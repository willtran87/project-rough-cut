import {TRIMMER} from './under-green-trimmer.js';

const clamp=t=>Math.max(0,Math.min(1,t));
// Secondary body acting follows the collision-authoritative weapon pose.
// Analytic phase curves are stable at every render rate and on duplicate frames.
export function attackActing(joe,pose){
 const attack=['windup','sweep','recover'].includes(joe.phase);
 let lead=0,drive=0,settle=0,bank=0;
 if(joe.phase==='windup'){
  const w=Math.sin(Math.PI*clamp(joe.age/.62));
  lead=.118*w*w;bank=-.022*w*w;
 }
 if(joe.phase==='sweep'){
  const t=clamp(joe.age/TRIMMER.sweepSeconds);
  // C^1-zero-velocity sin^2(pi*t) envelope: torso drives first, then blade whips past.
  const env=Math.sin(Math.PI*t),env2=env*env;
  lead=-.145*Math.sin(2*Math.PI*t)*env2;drive=.058*env2;bank=.028*env2;
 }
 if(joe.phase==='recover'){
  const t=clamp((joe.age-.16)/(TRIMMER.recoverSeconds-.16));
  // Heavy forged-blade deceleration recoil with exact zero slope at t = 0 and t = 1.
  const env=Math.sin(Math.PI*t),env2=env*env;
  settle=.032*Math.sin(2.5*Math.PI*t)*env2*Math.exp(-2.4*t);
 }
 const raised=attack?pose.raised:0;
 const result={yaw:-pose.angle*.5+lead*raised+settle,
  pitch:-.06*raised-drive-Math.abs(settle)*.35,roll:-.025*Math.sin(pose.angle)*raised+bank*raised+settle*.52};
 // A scenery-blocked cut starts recovery from the exact interrupted body
 // pose as well as the exact interrupted weapon pose, without snapping.
 const from=joe.recoveryFrom;
 if(joe.phase==='recover'&&from?.acting){
  const t=clamp((joe.age-.16)/(TRIMMER.recoverSeconds-.16)),remaining=1-t*t*(3-2*t);
  result.yaw+=(from.acting.yaw+from.angle*.5)*remaining;
  result.pitch+=(from.acting.pitch+.06*from.raised)*remaining;
  result.roll+=(from.acting.roll+.025*Math.sin(from.angle)*from.raised)*remaining;
 }
 return result;
}
