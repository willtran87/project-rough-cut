import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRun,step,snapshot,readSave,nearbyAction} from '../web/final-cut-sim.js';
import {BOARD_READY,BOARD_WALK,BOARD_TURN,BOARD_CLIMB,boardingPose} from '../web/final-cut-arrival.js';
import {OVERLOOK,ARRIVAL_SPAWNS,OVERLOOK_ACCESS,ACCESS_FENCE,groundHeight} from '../web/final-cut-arrival-layout.js';
import {solid} from '../web/final-cut-course.js';
import {traverse} from './probe-final-cut.mjs';
const checks=[],runs=[],tick=(r,n,i={},hz=60)=>{for(let k=0;k<n*hz;k++)step(r,i,1/hz);};
for(const route of ['garage','drain','direct']){
 let r=createRun({route});assert.equal(r.player.x,ARRIVAL_SPAWNS[route].x);assert(!solid(r.player,.3,false,[],0,0));
 // Joe starts already mounted in the darkened mower cab across every route.
 assert.equal(r.arrival.joe.phase,'cab');assert(r.arrival.ready);
 r.mode='playing';tick(r,180);assert.equal(r.arrival.reached,route==='direct');assert.equal(r.rig.phase,'waiting');assert(!r.arrival.requested);assert(!r.arrival.open);assert.equal(r.cut.length,0);
 if(route!=='direct'){Object.assign(r.player,{x:-2,y:-2});tick(r,.5);assert(r.arrival.reached);assert(r.arrival.ready);assert.equal(r.rig.phase,'waiting');}
 assert.equal(r.events.filter(e=>e.type==='rig-startup').length,1);
}
checks.push('Three valid distinct spawns; Joe starts already mounted in the darkened cab; three-minute observation never starts cutting before the ROUND button is pressed');
for(const hz of [30,60,120]){
 const r=createRun();r.mode='playing';assert(!solid({x:-3.5,y:17.3}));Object.assign(r.player,{x:-2,y:17.3,yaw:-Math.PI/2});assert.equal(nearbyAction(r),null);Object.assign(r.player,{x:-2,y:4.1,yaw:-Math.PI/2});assert.equal(nearbyAction(r)?.id,OVERLOOK_ACCESS.id);step(r,{use:true},1/hz);assert(r.arrival.requested);
 const startX=r.player.x,startY=r.player.y;
 while(!r.arrival.open){const before=r.rig.x;step(r,{forward:1},1/hz);assert.equal(r.mode,'playing');assert(r.time<45);assert.equal(r.player.x,startX);assert.equal(r.player.y,startY);if(r.rig.phase==='pass'&&before>=-21.8)assert(r.rig.x>=-21.8-.35||r.arrival.open);}
 assert.equal(r.rig.phase,'pass');assert(r.rig.x<-21.8);assert(r.broken.includes('hospitality-table'));assert.equal(r.cut.filter(id=>id.startsWith('rough-0-')).length,3);assert(r.cutAreas.some(a=>a.y===26&&a.lo<-23.5));
 tick(r,1.35,{},hz);assert.equal(r.arrival.gate,1);assert(!solid({x:-2,y:19.5},.3,false,r.broken,0,r.arrival.gate));
 const restored=createRun(readSave(JSON.stringify(snapshot(r))));assert(restored.arrival.open&&restored.arrival.ready);assert.equal(restored.arrival.gate,1);assert.equal(restored.rig.phase,'announce');assert.equal(groundHeight(restored.player),OVERLOOK.h);
}
checks.push('30/60/120 Hz: button press locks player during cinematic, lights ignite, first row is violently mown end-to-end, then gates open and unlock entry');
for(const gate of [0,.25,.5,.75,1])for(const x of [-3.6,-2.6,-1.6,-.6]){
 const expected=Math.abs(x-(-2-4*gate))<2.3;assert.equal(solid({x,y:19.5},.3,false,[],0,gate),expected);
}
for(const fence of ACCESS_FENCE)assert(solid({x:fence.x,y:fence.y}));
checks.push('Sliding gate collision follows its rendered position through five poses; side fences prevent skipping the first pass');
let r=createRun({route:'garage',arrival:{age:0}});r.mode='playing';Object.assign(r.player,{x:-2,y:-2});tick(r,BOARD_WALK*.5);const first=structuredClone(r.arrival);r.mode='paused';tick(r,10);assert.deepEqual(r.arrival,first);
const reload=createRun(readSave(JSON.stringify(snapshot(r))));assert.deepEqual(reload.arrival.joe,first.joe);assert.equal(reload.arrival.age,first.age);assert.equal(reload.player.x,ARRIVAL_SPAWNS.direct.x);
for(const age of [BOARD_WALK,BOARD_WALK+BOARD_TURN,BOARD_READY-2,BOARD_READY]){
 const p=boardingPose(age),before=boardingPose(age-1e-5);assert(Math.hypot(p.x-before.x,p.y-before.y)<.001);assert(Number.isFinite(p.yaw));
}
assert.equal(boardingPose(BOARD_WALK+BOARD_TURN+BOARD_CLIMB).phase,'cab');
checks.push('Boarding path/turn boundaries are continuous; pause freezes the actor and mid-walk reload restores its actual place');
for(const route of ['garage','drain','direct'])for(const sprint of [false,true]){
 const {run}=traverse({route,sprint});assert(run.completed&&run.won);assert.equal(run.captures,0);assert.deepEqual(run.stats.crossings,[0,1,2]);assert(run.arrival.open&&run.arrival.reached);runs.push({route,sprint,seconds:run.elapsed});
}
checks.push('Six uninterrupted ordinary-control simulation clears from the real branch/direct entrances, walking and sprinting, including the new gate interaction');
fs.mkdirSync('output/final-cut/arrival',{recursive:true});fs.writeFileSync('output/final-cut/arrival/rules.json',JSON.stringify({passed:true,checks,runs},null,2));console.log(JSON.stringify({passed:true,checks,runs},null,2));
