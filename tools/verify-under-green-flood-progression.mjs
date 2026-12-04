import assert from 'node:assert/strict';
import {floodState,floodFor,floodLevel,floodTarget,floodStepWarning,floodBounds,floodPace,joeFloodPace,floodCrossingScale,floodCrossingScaleFor,FLOOD_STEP,FLOOD_MAX_DEPTH} from '../web/under-green-flood.js';
import {createRun,step} from '../web/under-green-sim.js';

const checks=[];
const near=(a,b,e=1e-9)=>Math.abs(a-b)<=e;

// Level 0 is the original chapter flood, unchanged.
for(let e=0;e<=240;e+=.25){const s=floodState(e);assert(s.depth>=0&&s.depth<=.38+1e-12);assert(s.floor===0);}
assert.equal(floodState(0).phase,'dry');assert.equal(floodState(48).depth,.38);assert.equal(floodState(70).depth,0);
checks.push('No objectives: original 0–0.38 m cycle and dry troughs');

// Each objective raises the standing floor; peaks never exceed the flood mesh cap.
const b0=floodBounds(0),b1=floodBounds(1),b2=floodBounds(2);
assert(b0.floor===0&&b1.floor>b0.floor&&b2.floor>b1.floor);assert(b2.peak<=FLOOD_MAX_DEPTH&&b1.peak>=b0.peak);
for(const L of [0,.5,1,1.5,2])for(let e=0;e<=300;e+=.2){const s=floodState(e,L),b=floodBounds(L);assert(s.depth>=b.floor-1e-12&&s.depth<=b.peak+1e-12,JSON.stringify({L,e,s}));}
checks.push('Floor rises 0 → '+b1.floor+' → '+b2.floor+' m; peak capped at '+b2.peak+' m');

// The cycle is modulated, not replaced: same period, longer high, never below the floor.
const highSeconds=L=>{let n=0;for(let e=32;e<98;e+=.05)if(floodState(e,L).phase==='high')n+=.05;return n;};
assert(highSeconds(1)>highSeconds(0)+3&&highSeconds(2)>highSeconds(1)+3);
for(const L of [0,1,2]){assert.equal(floodState(32+3,L).phase,'warning');assert.equal(floodState(32+66+3,L).phase,'warning');}
checks.push('Cycle period unchanged; peak hold grows '+highSeconds(0).toFixed(1)+' → '+highSeconds(1).toFixed(1)+' → '+highSeconds(2).toFixed(1)+' s');

// Depth is continuous in time while a level changes (no pops when an objective lands).
for(const L of [0,.5,1,1.5,2])for(let e=0;e<300;e+=.01){const a=floodState(e,L).depth,c=floodState(e+.01,L).depth;assert(Math.abs(a-c)<.004,JSON.stringify({L,e,a,c}));}
for(let e=0;e<300;e+=.37)for(let L=0;L<2;L+=.01){assert(Math.abs(floodState(e,L).depth-floodState(e,L+.01).depth)<.004);}
checks.push('Depth continuous across time and level changes');

// Progression comes from the attempt's own completion times, with a warning before the rise.
const r=createRun();r.mode='playing';r.time=40;r.elapsed=10;
assert.equal(floodLevel(r),0);assert.equal(floodTarget(r),0);
r.headgate=true;r.headgateAt=40;
assert.equal(floodLevel(r),0);assert.equal(floodTarget(r),1);assert.equal(floodStepWarning(r),0);
r.time=41.5;assert.equal(floodLevel(r),0,'Floor holds still through the pipe warning');assert(floodStepWarning(r)>.3);
r.time=40+FLOOD_STEP.warning+FLOOD_STEP.rise/2;assert(near(floodLevel(r),.5));
r.time=40+FLOOD_STEP.warning+FLOOD_STEP.rise+.01;assert.equal(floodLevel(r),1);assert.equal(floodStepWarning(r),0);
r.bypass=true;r.bypassAt=r.time+100;r.time+=200;assert.equal(floodLevel(r),2);assert.equal(floodTarget(r),2);
const steady={...r,difficulty:'steady'};assert.equal(floodLevel(steady),1);assert.equal(floodTarget(steady),1);
checks.push('Rise follows each completion after a '+FLOOD_STEP.warning+' s warning over '+FLOOD_STEP.rise+' s; Steady uses half steps');

// Checkpoint fixtures and retries present the matching level immediately.
assert.equal(floodLevel(createRun(0)),0);assert.equal(floodLevel(createRun(2)),2);assert.equal(floodLevel(createRun(3,false,'steady')),1);
checks.push('Fresh start is dry; checkpoints after both reliefs start at the raised floor');

// Player and Joe speeds: Joe loses only half of the player's slowdown.
const move=(cp,elapsed,diff='standard')=>{const run=createRun(cp,false,diff);run.mode='playing';run.elapsed=elapsed;Object.assign(run.player,{x:0,y:5,yaw:0});const y0=run.player.y;for(let n=0;n<60;n++)step(run,{forward:1});return run.player.y-y0;};
const dry=move(0,0),floored=move(2,0);
assert(near(floored/dry,floodPace(b2.floor),1e-6),JSON.stringify({dry,floored}));
for(const L of [0,1,2])for(let e=30;e<120;e+=.5){const s=floodState(e,L),j=joeFloodPace(s);assert(j>=s.speedScale-1e-12&&near(1-j,(1-s.speedScale)/2));}
checks.push('Player at full raised floor walks '+(floored/dry*100).toFixed(1)+'%; Joe always loses half as much');

// Crossing advice never promises a faster pace than the water can impose.
for(const L of [0,1,2])for(let e=0;e<200;e+=.5){const scale=floodCrossingScale(e,L);assert(scale<=floodState(e,L).speedScale+1e-12);}
const mid={...createRun(),mode:'playing',time:50,elapsed:20,headgate:true,headgateAt:49};
assert(floodCrossingScaleFor(mid)<=floodPace(b1.floor)+1e-12,'Advice uses the floor still to come');
checks.push('Crossing advice uses the pending floor and peak');

// Pause freezes progression with the clock.
const paused=createRun(2);paused.mode='paused';const before=JSON.stringify(floodFor(paused));step(paused,{forward:1});assert.equal(JSON.stringify(floodFor(paused)),before);
checks.push('Pause freezes the flood');
console.log(JSON.stringify({passed:true,checks},null,1));
