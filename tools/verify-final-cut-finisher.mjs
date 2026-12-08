// The sunk tractor does not end the Final Cut. Joe climbs out, stands on the
// bank taunting, and must be hit by three golf balls before the road gate lets
// the player leave. He never moves from his spot and can never hurt the player.
import assert from 'node:assert/strict';
import {createRun,step,objective,threat,snapshot,readSave,nearbyAction} from '../web/final-cut-sim.js';
import {FINISH_HITS,TAUNT_SPOT,GATE_HOLD_Y,EXIT_END,finisherActive} from '../web/final-cut-ending.js';
import {planChip,flightPoint,BALL_CAPACITY} from '../web/final-cut-balls.js';
import {groundHeight} from '../web/final-cut-arrival-layout.js';
import {JOE_LINES} from '../web/final-cut-dialogue-lines.js';

const run=(seconds,r,input={})=>{for(let i=0;i<seconds*60;i++)step(r,input,1/60);};
const won=()=>{const r=createRun({checkpoint:2,won:true,ending:{age:0,hits:0}});r.mode='aftermath';return r;};
const checks=[];
const r=won();
assert.match(objective(r),/climbing out/);
run(EXIT_END+.5,r);assert.match(objective(r),/on foot/);
run(40,r);
const joe=r.ending.joe;
assert.equal(joe.phase,'taunt');assert(finisherActive(r));
assert(Math.hypot(joe.x-TAUNT_SPOT.x,joe.y-TAUNT_SPOT.y)<.05,'Joe stands at the taunt spot');
assert.equal(r.ballCount,BALL_CAPACITY,'Carried balls are kept into the finisher');

assert.match(objective(r),/Hits: 0 of 3/);assert.match(threat(r),/0\/3/);
checks.push('Joe dismounts, walks to the bank and stands; objective and warning ask for three hits');

// He taunts, stays put and is harmless, even with the player beside him.
const spoken=new Set();const at={x:joe.x,y:joe.y};
Object.assign(r.player,{x:joe.x+.4,y:joe.y-.6});
for(let i=0;i<60*45;i++){step(r,{},1/60);const m=/“(.+)”/.exec(r.dialogue||'');if(m)spoken.add(m[1]);}
assert(spoken.size>=5,'Several different taunts are spoken: '+spoken.size);
assert([...spoken].every(t=>JOE_LINES.some(l=>l.id.startsWith('taunt-')&&l.text===t)));
assert.equal(r.mode,'aftermath');assert.equal(r.failure,null);
assert(Math.hypot(joe.x-at.x,joe.y-at.y)<.001,'Joe does not move while taunting');
checks.push(`Joe stands still and cycles ${spoken.size} taunts without harming a player beside him`);

// The gate refuses to release while he stands.
Object.assign(r.player,{x:0,y:97});step(r,{},1/60);
assert(r.player.y<=GATE_HOLD_Y+.001);assert.equal(r.ending.secured,false);
checks.push('The road gate holds the player back until Joe is finished');

// Find a chip that reaches him, then land three.
function aimAtJoe(){
 const feet=groundHeight(joe);
 for(const back of [7,9,6,11,5])for(const pitch of [.1,.2,.05,.3,0,-.1]){
  Object.assign(r.player,{x:joe.x,y:joe.y-back,yaw:0,rearAngle:0,pitch});
  for(let power=0;power<=1.001;power+=.05){
   const plan=planChip(r,power);if(plan.blocked)continue;
   for(let t=.05;t<1;t+=.01){const p=flightPoint(plan,t);if(p.z>feet&&p.z<feet+2.05&&Math.hypot(p.x-joe.x,p.y-joe.y)<.45)return power;}
  }
 }
 throw Error('No chip reaches Joe from in front of him');
}
function chip(power){
 step(r,{chipStart:true,chipHeld:true},1/60);
 for(let i=0;i<Math.round(power*1.2*60)-1;i++)step(r,{chipHeld:true},1/60);
 step(r,{chipRelease:true},1/60);run(2,r);
}
// A miss costs a ball but no progress.
Object.assign(r.player,{x:joe.x,y:joe.y-8,yaw:Math.PI,rearAngle:0,pitch:.1});chip(.5);
assert.equal(r.ending.hits,0);assert.equal(r.ballCount,BALL_CAPACITY-1);
checks.push('A missed chip spends a ball and scores nothing');
let recovered=0;
for(let n=1;n<=FINISH_HITS;n++){
 if(!r.ballCount){
  // Out of balls: pick a landed one back up, exactly as in the fight.
  assert.match(objective(r),/Recover a golf ball/);
  const b=r.balls.find(b=>b.landed);Object.assign(r.player,{x:b.x,y:b.y-1,yaw:0,rearAngle:0,pitch:0});
  assert.equal(nearbyAction(r)?.id,'recover-ball');step(r,{use:true},1/60);assert.equal(r.ballCount,1);recovered++;
 }
 const power=aimAtJoe();chip(power);
 assert.equal(r.ending.hits,n,'hit '+n+' registers');
 if(n<FINISH_HITS){assert.match(objective(r),new RegExp(`Hits: ${n} of 3`));assert.equal(joe.phase,'taunt');}
}
assert(recovered>=1,'the third hit needed a recovered ball');
assert.equal(r.ending.joe.phase,'down');assert(!finisherActive(r));
assert.match(threat(r),/JOE IS DOWN/);assert.match(objective(r),/public road/);
assert.deepEqual(r.events.filter(e=>e.type==='joe-finished').length<=1,true);
checks.push('Three hits put Joe down; the objective returns to reaching the road');
// Balls are dead again once he is finished.
const before=r.ballCount;step(r,{chipStart:true,chipHeld:true},1/60);assert.equal(r.ballAim.active,false);assert.equal(r.ballCount,before);

// Saving mid-fight keeps the count; a finished save stays finished.
const half=won();run(60,half);half.ending.hits=2;const again=createRun(readSave(JSON.stringify(snapshot(half))));
assert.equal(again.ending.hits,2);assert.equal(again.ending.joe.phase,'taunt');
const done=createRun(readSave(JSON.stringify(snapshot(r))));assert.equal(done.ending.hits,FINISH_HITS);assert.equal(done.ending.joe.phase,'down');
checks.push('Hit count and Joe’s state survive save and reload');

// While Joe is still bloating before he explodes, the road gate stays closed.
assert.equal(r.ending.exploded,false);assert.equal(r.ending.gate,1);
Object.assign(r.player,{x:0,y:97});step(r,{},1/60);
assert(r.player.y<=GATE_HOLD_Y+.001);assert.equal(r.ending.secured,false);
checks.push('The road gate stays closed while Joe bloats before exploding');

// Once Joe explodes, the road gate swings open and lets the player through.
run(4.5,r);
assert.equal(r.ending.exploded,true);assert.equal(r.ending.gate,0);
Object.assign(r.player,{x:0,y:99});step(r,{},1/60);assert.equal(r.ending.secured,true);
checks.push('Once Joe explodes the gate swings open and the player reaches the public side');

// Running out of balls never strands the player.
const dry=won();run(60,dry);dry.ballCount=0;run(3,dry);assert.equal(dry.ballCount,0,'no free balls appear');
Object.assign(dry.player,{x:-23.5,y:82.4,yaw:0,rearAngle:0,pitch:0});
assert.equal(nearbyAction(dry)?.id,'balls-pavilion');step(dry,{use:true},1/60);assert.equal(dry.ballCount,BALL_CAPACITY);
assert.equal(nearbyAction(dry),null,'a full hand cannot take more');
checks.push('Balls follow the normal rules in the finisher: carry three, recover from the ground, refill at a basket');
for(const id of [...Array.from({length:10},(_,i)=>'taunt-'+(i+1)),'struck-1','struck-2','struck-3'])assert(JOE_LINES.some(l=>l.id===id&&l.duration>0),'voiced line '+id);
checks.push('All 10 taunts and 3 hit reactions have recorded clips');
console.log(JSON.stringify({passed:true,checks}));
