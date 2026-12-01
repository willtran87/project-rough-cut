// Two Wings and a Sinkhole: priming the pump pressurizes both Fairway Mainline
// Hydrants; baiting Joe into smashing them shears off his left and right wings,
// erupts permanent geysers, and overflows the Nursery Swale to keep his tractor.
import assert from 'node:assert/strict';
import {createRun,step,snapshot,readSave,nearbyAction,objective,threat} from '../web/final-cut-sim.js';
import {BASIN_TIMING as T,BREAKER,BLACKOUT} from '../web/final-cut-basin-layout.js';
import {valveState,basinById,stageOf,swaleArmed,lightsDown} from '../web/final-cut-basins.js';
import {seesPlayer} from '../web/final-cut-ambush.js';
import {courseLightState} from '../web/final-cut-reveal.js';
import {BELL,PAVILION_OVERRIDE,refuge,inPotBunker} from '../web/final-cut-course.js';
import {POT_BUNKERS,groundHeight} from '../web/final-cut-arrival-layout.js';
import {finaleOutcome} from '../web/final-cut-outcome.js';
import {traverse} from './probe-final-cut.mjs';

const checks=[],dt=1/60;
const wait=(r,seconds,input={})=>{for(let t=0;t<seconds&&['playing','aftermath'].includes(r.mode);t+=dt)step(r,input,dt);};
const fresh=()=>{const r=createRun({checkpoint:1,openingSeen:true});r.mode='playing';Object.assign(r.player,{x:10,y:13});return r;};
const near=basinById('near'),far=basinById('far'),swale=basinById('swale');

// 1. Hydrant pressurization, instant tap-clang lure, and golf-ball hydrant strike.
{
 const dry=createRun({openingSeen:true});dry.mode='playing';
 assert(!valveState(dry,near).ok,'no hydrant pressure before priming the pump');
 const r=fresh();
 assert(valveState(r,near).ok,'South Hydrant is pressurized and ready once pump is primed');
 assert(valveState(r,far).ok,'North Hydrant is pressurized and ready once pump is primed');
 assert(!valveState(r,swale).ok,'Nursery Swale gauge is informational and floods automatically from hydrant ruptures');
 Object.assign(r.player,{x:near.x,y:near.y+.8,yaw:Math.PI});
 assert.equal(nearbyAction(r)?.id,'valve-near');
 step(r,{use:true},dt);
 assert.equal(r.lure?.source,'hydrant clang','single tap clangs the hydrant bell to bait Joe');
 assert.equal(r.lure?.hydrant,'near');
 assert(!valveState(r,near).ok,'brief cooldown prevents accidental double-clanging');

 // Chipped golf ball clangs a pressurized hydrant from afar!
 const bRun=fresh();
 Object.assign(bRun.player,{x:near.x,y:near.y-12,yaw:0,pitch:0});
 step(bRun,{chipStart:true,chipHeld:true},dt);
 wait(bRun,.38,{chipHeld:true});
 assert.equal(bRun.ballAim.plan?.hydrantHit,'near','aiming at a pressurized hydrant snaps onto its bell-cap');
 step(bRun,{chipRelease:true},dt);
 wait(bRun,1.2);
 assert.equal(bRun.lure?.hydrant,'near','landed ball clangs the hydrant and sets hydrant lure');
 checks.push('Priming the pump pressurizes both Fairway Hydrants; tapping Use or hitting one with a golf ball clangs its bell');
}

// 2. Smashing Hydrant 1 shears the Port Wing (stage 1, Swale 50%); smashing Hydrant 2 shears the Starboard Wing (stage 2, Swale 100% permanent).
{
 const r=fresh();
 Object.assign(r.rig,{x:near.x+4,y:near.y+2.15,yaw:-Math.PI/2,direction:-1,lane:0,phase:'pass',deployment:1,passSerial:2,attack:{entry:'east',from:{x:21.8,y:near.y+2.15},to:{x:-21.8,y:near.y+2.15},yaw:-Math.PI/2,axis:'x',hydrant:'near',inArena:true}});
 wait(r,.8);
 assert.equal(r.rig.phase,'mired','hitting pressurized South Hydrant staggers the rig in the geyser');
 assert.equal(r.stage,1);
 assert.equal(r.rig.wingsBroken,1,'port cutting wing is sheared off');
 assert.equal(r.basins.near.state,'spent');
 assert.match(threat(r),/WING SHEARED/);
 wait(r,T.mire+.3);
 assert.equal(r.rig.phase,'pass','Joe wrenches free down to one wing');
 assert(Math.abs(r.water-.5)<.05,'first ruptured hydrant fills the Nursery Swale to 50%');
 assert(!swaleArmed(r),'50% Swale does not yet end the round');

 // Half-flooded Swale only slips his wheels!
 Object.assign(r.rig,{x:14,y:74,yaw:-Math.PI/2,direction:-1,lane:2,phase:'pass',deployment:1,passSerial:3,attack:{entry:'east',from:{x:21.8,y:74},to:{x:-21.8,y:74},yaw:-Math.PI/2,axis:'x',inArena:true}});
 wait(r,1.1);
 assert.equal(r.stats.slips,1,'half-flooded Swale slips his tires and warns the player');
 assert(!r.won);

 // Smash North Hydrant with his remaining Starboard Wing!
 Object.assign(r.rig,{x:far.x+4,y:far.y-2.15,yaw:-Math.PI/2,direction:-1,lane:2,phase:'pass',deployment:1,passSerial:4,attack:{entry:'east',from:{x:21.8,y:far.y-2.15},to:{x:-21.8,y:far.y-2.15},yaw:-Math.PI/2,axis:'x',hydrant:'far',inArena:true}});
 wait(r,.8);
 assert.equal(r.stage,2);
 assert.equal(r.rig.wingsBroken,2,'starboard cutting wing is sheared off, leaving the bare tractor');
 assert(swaleArmed(r),'Nursery Swale is armed permanently');
 wait(r,T.mire+1.2);
 assert.equal(r.water,1,'Nursery Swale reaches 100% full and never drains');
 wait(r,60);
 assert.equal(r.water,1,'flooded Nursery Swale persists indefinitely without a drain timer');

 const restored=createRun(readSave(JSON.stringify(snapshot(r))));
 assert.equal(restored.stage,2);assert.equal(restored.rig.wingsBroken,2);assert.equal(restored.water,1);assert(swaleArmed(restored));
 checks.push('Smashing both hydrants progressively shears off left then right cutting wings, slips on 50% Swale, permanently floods 100% Swale, and survives save/reload');
}

// 3. Sunken Pot Bunkers let spinning cutting wings pass safely overhead when crouched, while standing still captures.
{
 const b=POT_BUNKERS[0];
 assert(groundHeight(b)<-.9,'pot bunker bowl is recessed nearly a metre below fairway turf');
 assert(inPotBunker(b)?.id===b.id);
 // Crouched in bunker: wing roars overhead without capture and triggers bunker-overpass!
 let r=fresh();
 Object.assign(r.player,{x:b.x,y:b.y,crouch:true});
 Object.assign(r.rig,{x:b.x+6,y:b.y+3.2,yaw:-Math.PI/2,direction:-1,phase:'pass',deployment:1,passSerial:2,attack:{entry:'east',from:{x:21.8,y:b.y+3.2},to:{x:-21.8,y:b.y+3.2},yaw:-Math.PI/2,axis:'x',inArena:true}});
 wait(r,1.2,{crouch:true});
 assert.equal(r.mode,'playing','crouching in a sunken sand bunker survives an overhead cutting-wing pass');
 assert(r.events.some(e=>e.type==='bunker-overpass'),'overhead blade pass emits bunker-overpass event');

 // Standing in bunker: head is above the lip, so active cutting bank still captures!
 r=fresh();
 Object.assign(r.player,{x:b.x,y:b.y,crouch:false});
 Object.assign(r.rig,{x:b.x+6,y:b.y+3.2,yaw:-Math.PI/2,direction:-1,phase:'pass',deployment:1,passSerial:2,attack:{entry:'east',from:{x:21.8,y:b.y+3.2},to:{x:-21.8,y:b.y+3.2},yaw:-Math.PI/2,axis:'x',inArena:true}});
 wait(r,1.2,{crouch:false});
 assert.equal(r.mode,'caught','standing upright in a sand bunker does not grant blade immunity');
 checks.push('Sunken pot bunkers protect crouched players from overhead cutting wings while standing players remain vulnerable');
}

// 4. Bell, floodlight breaker, and course-side Scoreboard Override stanchion.
{
 const r=fresh();Object.assign(r.player,{x:10,y:13,yaw:0});assert(refuge(r.player));assert.notEqual(nearbyAction(r)?.id,'bell');
 Object.assign(r.player,{x:BREAKER.x+.8,y:BREAKER.y,yaw:-Math.PI/2});assert.equal(nearbyAction(r)?.id,'breaker');
 Object.assign(r.rig,{x:-20,y:50});Object.assign(r.player,{x:5,y:50});const lit=seesPlayer(r);
 Object.assign(r.player,{x:BREAKER.x+.8,y:BREAKER.y,yaw:-Math.PI/2});step(r,{use:true},dt);assert(r.blackout.until>r.time);
 Object.assign(r.player,{x:5,y:50});assert(lit&&!seesPlayer(r));
 wait(r,1);assert(lightsDown(r)>.99);assert(courseLightState(r)<.2);
 wait(r,BLACKOUT.seconds+BLACKOUT.restore+.2);assert.equal(lightsDown(r),0);

 // Verify Scoreboard Override works on the course side (y=91.8) without prematurely locking ending.secured!
 const winRun=createRun({checkpoint:2,won:true,loadLimit:true,priorEvidence:1,evidenceVersion:2});
 winRun.mode='aftermath';
 Object.assign(winRun.player,{x:PAVILION_OVERRIDE.x,y:PAVILION_OVERRIDE.y-1.1,yaw:0});
 step(winRun,{},dt);
 assert(!winRun.ending.secured,'approaching override on course side does not prematurely close the road gate');
 assert.equal(nearbyAction(winRun)?.id,'scoreboard-override');
 step(winRun,{use:true},dt);
 assert(winRun.broadcastOverride);
 assert.equal(finaleOutcome(winRun).title,'Public notice · The audit goes live');
 checks.push('Breaker drops floodlights; course-side Scoreboard Override broadcasts recovered evidence before crossing the road gate');
}

// 5. Ordinary-input pilot clears all three cutting plans by shearing both wings and sinking the tractor.
const rounds=[];
for(const seed of [0,1,2]){
 const {run:r}=traverse({seed});
 assert(r.won&&r.completed,`seed ${seed}: tractor sunk and escaped`);
 assert.equal(r.stage,2);assert.equal(r.rig.wingsBroken,2);assert.equal(r.captures,0);
 rounds.push({seed,seconds:+r.time.toFixed(1),floods:r.stats.floods});
}
checks.push('Ordinary-input pilot shears both cutting wings and sinks the tractor on all three cutting plans');

// 6. Records choice persists.
{
 const r=createRun({checkpoint:2,loadLimit:true,evidenceVersion:2});assert.equal(finaleOutcome(r).id,'documented');
 r.recordChoice='kept';assert.equal(finaleOutcome(r).id,'kept');assert.equal(createRun(snapshot(r)).recordChoice,'kept');
 assert.equal(finaleOutcome(createRun({checkpoint:2})).id,'survived');
 checks.push('Keeping or filing the records changes the ending and is saved');
}
console.log(JSON.stringify({passed:true,checks,rounds}));
