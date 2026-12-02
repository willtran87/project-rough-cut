import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRun,step,snapshot,nearbyAction} from '../web/final-cut-sim.js';
import {BOARD_READY,BOARD_STARTUP} from '../web/final-cut-arrival.js';
import {rigLampState,courseLightState,openingBankLevels} from '../web/final-cut-reveal.js';
import {OVERLOOK_ACCESS} from '../web/final-cut-arrival-layout.js';
const checks=[],runs=[];
for(const hz of [30,60,120]){
 const r=createRun();r.mode='playing';assert.equal(nearbyAction(r),OVERLOOK_ACCESS);
 for(let k=0;k<180*hz;k++)step(r,{},1/hz);
 assert.equal(r.rig.phase,'waiting');assert.deepEqual(rigLampState(r),{marker:0,beam:0,cab:0});assert.equal(courseLightState(r),0);assert(!r.arrival.requested);
 step(r,{use:true},1/hz);assert(r.arrival.requested);assert.equal(nearbyAction(r),null);let previous=0,sawDarkFlyover=false,sawCabFirst=false,sawSequentialBanks=false;const samples=[];
 while(r.rig.phase==='reveal') {
  const lamps=rigLampState(r),banks=openingBankLevels(r);
  if(r.rig.age>1.2&&r.rig.age<2.4){assert.equal(lamps.cab,0);assert.equal(lamps.marker,0);assert.equal(lamps.beam,0);sawDarkFlyover=true;}
  if(r.rig.age>3.2&&r.rig.age<3.9&&lamps.cab>.8&&lamps.beam===0)sawCabFirst=true;
  if(banks[1]>.8&&banks[2]<.2)sawSequentialBanks=true;
  if(r.rig.age<=4.05)assert.equal(lamps.beam,0);
  assert(lamps.beam>=previous);assert.equal(courseLightState(r),lamps.beam);previous=lamps.beam;
  samples.push({age:r.rig.age,...lamps,deployment:r.rig.deployment});step(r,{},1/hz);assert.equal(r.mode,'playing');
 }
 assert(sawDarkFlyover,'Joe and the rig must stay pitch-dark throughout the aerial flyover');
 assert(sawCabFirst,'Cab spotlight must illuminate Joe in darkness before main beams');
 assert(sawSequentialBanks,'Stadium floodlight banks must strike on sequentially');
 assert(r.openingSeen);assert.equal(rigLampState(r).beam,1);assert(samples.some(s=>s.beam>0&&s.beam<1&&s.deployment>0));
 const restored=createRun(snapshot(r));assert.equal(restored.rig.phase,'announce');assert.deepEqual(rigLampState(restored),{marker:1,beam:1,cab:1});
 while(!r.arrival.open){step(r,{},1/hz);assert(r.time<230);assert.equal(r.mode,'playing');}
 assert(r.rig.x<-21.8);runs.push({hz,samples:samples.length,opened:r.rig.x,seconds:r.time});
}
checks.push('30/60/120 Hz: Joe waits mounted in pitch darkness, ROUND button ignites cab spotlight first, then markers, headlamps and sequential floodlight banks, then violent first-row mow opens gate');
for(const age of [0,BOARD_READY-BOARD_STARTUP-.1,BOARD_READY-BOARD_STARTUP+.3,BOARD_READY-.2]){const r=createRun({arrival:{reached:true,age,motionVersion:3,requested:true}});r.mode='playing';const before=rigLampState(r);const restored=createRun(snapshot(r));assert.deepEqual(rigLampState(restored),before);r.mode='paused';step(r,{},2);assert.deepEqual(rigLampState(r),before);if(age<=BOARD_READY-BOARD_STARTUP)assert.equal(before.marker,0);}
checks.push('Startup marker lighting follows saved boarding clock and stays frozen while paused');
const fenceSpot=createRun();fenceSpot.mode='playing';Object.assign(fenceSpot.player,{x:-2,y:17.3,yaw:-Math.PI/2});assert.equal(nearbyAction(fenceSpot),null);step(fenceSpot,{use:true},1/60);assert(!fenceSpot.arrival.requested);
checks.push('Fence-level start post is removed; only the elevated overlook ROUND post begins the encounter');
for(const age of [0,2,4,8,12]){const r=createRun({checkpoint:2,ending:{age}});assert.deepEqual(rigLampState(r),{marker:Math.max(0,1-age/8),beam:Math.max(0,1-age/8),cab:Math.max(0,1-age/8)});assert.equal(courseLightState(r),1);}
checks.push('Both light sets share the physical aftermath fade and remain off after shutdown');
checks.push('Tournament floodlights stay off until player-requested reveal, rise smoothly with deployment and remain on through victory/reload after the rig lights fade');
fs.mkdirSync('output/final-cut/reveal',{recursive:true});fs.writeFileSync('output/final-cut/reveal/rules.json',JSON.stringify({passed:true,checks,runs},null,2));console.log(JSON.stringify({passed:true,checks,runs}));
