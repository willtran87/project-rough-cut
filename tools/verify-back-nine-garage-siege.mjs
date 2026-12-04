// The Back Nine garage is safe only once it is locked. A player who gets inside
// and waits is besieged: Joe rams the two entrance bollards, the second hit
// shears them, and the mower drives in. Locking promptly, or as soon as the
// first hit lands, must still save the player.
import assert from 'node:assert/strict';
import {createRun,updateRun} from '../web/back-nine-sim.js';
import {SIEGE_HITS} from '../web/chase-garage-siege.js';
import {GARAGE_HOLD_SECONDS} from '../web/chase-garage.js';

function stage(foot){
 const r=createRun(0,0,713);r.mode='driving';r.time=20;r.grace=0;r.departure.phase='finished';r.tension.cooldown=r.hunt.cooldown=100;r.story.seen=7;r.story.choiceSeen=0xffff;r.panic.armed=false;r.checkpoint=2;Object.assign(r.exitRelease,{released:true,open:1});
 if(foot){r.cart.health=0;r.cart.failedAt=0;r.cart.x=35;r.cart.y=10;r.foot={x:-23,y:806,yaw:Math.PI,viewYaw:Math.PI,speed:0,onFoot:true,invulnerable:0};}
 else Object.assign(r.cart,{x:-23,y:806,yaw:0,speed:0});
 Object.assign(r.joe,{x:-23,y:770,yaw:0,speed:0});return r;
}
function play(r,input,seconds=45){
 const start=r.time,marks={};
 for(let i=0;i<seconds*60&&!['dying','dead','complete','failed'].includes(r.mode);i++){
  const hits=r.siege.hits;updateRun(r,typeof input==='function'?input(r):input,1/60);
  if(r.siege.hits>hits)marks['hit'+r.siege.hits]=r.time-start;
  if(r.mode==='sealing')marks.sealing??=r.time-start;
  if(r.joe.y>801)marks.entered??=r.time-start;
 }
 return marks;
}
const checks=[];
{const r=stage(true),m=play(r,{});
 assert.equal(r.siege.hits,SIEGE_HITS);assert(r.siege.breachedAt!==null);assert(m.entered>m.hit2,'Joe enters only after the second hit');
 assert.equal(r.mode,'dying','A runner who waits inside is run down');
 assert(m.hit2-m.hit1>GARAGE_HOLD_SECONDS+.4,'The first hit leaves time to lock the shutter');
 assert.deepEqual(r.events.filter(e=>e.type.startsWith('garage-')).map(e=>e.type),['garage-ram','garage-breach']);
 checks.push(`Runner who waits: hits at ${m.hit1.toFixed(1)}s and ${m.hit2.toFixed(1)}s, then run down inside`);}
{const r=stage(false),m=play(r,{});
 assert(r.siege.breachedAt!==null&&m.entered>m.hit2);assert(r.cart.health<r.cart.maxHealth||r.mode==='dying','A parked cart is struck inside the bay');
 checks.push('Cart that waits: bollards sheared and the cart struck inside the bay');}
{const r=stage(true),m=play(r,{use:true});
 assert.equal(r.mode,'complete');assert.equal(r.siege.hits,0);assert.equal(r.siege.breachedAt,null);
 checks.push(`Locking at once seals at ${m.sealing.toFixed(1)}s with no hit landed`);}
{const r=stage(true),m=play(r,run=>run.siege.hits?{use:true}:{});
 assert.equal(r.mode,'complete');assert.equal(r.siege.hits,1);assert.equal(r.siege.breachedAt,null);assert(r.joe.y<800,'Joe stays outside a shutter that closed in time');
 checks.push('Locking after the first hit still seals before the second');}
{const r=stage(true);let left=false;play(r,run=>{if(run.siege.phase==='backoff'&&!left){run.foot.y=780;run.foot.x=-10;left=true;}return {};},9);
 assert(left);assert.equal(r.siege.breachedAt,null);assert.equal(r.siege.hits,0);assert.equal(r.siege.phase,'none');
 checks.push('Leaving the bay calls off the siege');}
console.log(JSON.stringify({passed:true,checks}));
