// Joe's readable intent on top of the baked walk and the weapon-driven attack
// acting: searching, spotting the player, committing to the chase, losing
// them, and guarding an opening. Presentation only: it reads the simulation's
// phase and sight flag and returns small extra chest/head rotations (radians).
// During windup, sweep and recover it adds only a wind-back that is released
// before the cut, so the collision-authoritative swing acting is unchanged.
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const KEYS=['chestPitch','chestRoll','chestYaw','headYaw','headPitch'];
// The pose Joe is trying to hold. `since` is seconds since sight changed.
export function bodyLanguageTarget(joe,{seen=false,since=9,lost=false,time=0,reduced=false}={}){
 const t={chestPitch:0,chestRoll:0,chestYaw:0,headYaw:0,headPitch:0,intent:'idle'},wave=reduced?0:1;
 const phase=joe.phase;
 if(phase==='absent'||phase==='enter'||phase==='blocked'||phase==='water-recovery')return t;
 if(phase==='windup'){
  // Rears back while the blade rises, then drops forward into the cut.
  const a=joe.age,back=smooth(a/.45)*(1-smooth((a-.72)/.2));
  t.chestPitch=-.09*back;t.headPitch=.06*back;t.intent='windup';return t;
 }
 if(phase==='sweep'||phase==='recover'){t.intent=phase;return t;}
 if(phase==='guard'){
  // Weight shifting from foot to foot, head cocked, watching the gap.
  t.chestPitch=.045;t.chestRoll=.048*Math.sin(time*1.65)*wave;t.headYaw=.08*Math.sin(time*1.65+.55)*wave;t.headPitch=-.045;t.intent='guard';return t;
 }
 if(seen){
  // Spot: sharp upright startle, chin rises. Commit: predator forward drive with fluid shoulder/head counter-rotation.
  const spot=1-smooth(since/.52),commit=smooth((since-.26)/.58),stride=clamp((joe.speed||0)/2.5)*wave;
  const stepPhase=((joe.walk||0)/1.16)*Math.PI*2;
  t.chestPitch=-.14*spot+.115*commit+.016*Math.sin(time*3.3)*wave*commit;
  t.headPitch=.13*spot-.085*commit;
  t.chestRoll=(.014*Math.sin(time*3.7)+.032*Math.sin(stepPhase)*stride)*commit*wave;
  t.chestYaw=.048*Math.cos(stepPhase)*stride*commit*wave;
  t.headYaw=-.032*Math.cos(stepPhase)*stride*commit*wave;
  t.intent=spot>.4?'spot':'commit';return t;
 }
 if(lost&&since<2.4){
  // Lose: pulls up short, shoulders settle, natural two-beat scan left and right with head leading chest.
  const fade=1-smooth((since-1.65)/.75);
  const scan=Math.sin(since*4.1),heldScan=Math.sign(scan)*smooth(Math.abs(scan)*1.35);
  t.chestPitch=.075*fade;t.headYaw=.56*heldScan*fade*wave;t.chestYaw=.16*heldScan*fade*wave;t.chestRoll=.026*Math.cos(since*4.1)*fade*wave;t.headPitch=-.03*fade;t.intent='lose';return t;
 }
 if(phase==='search'||phase==='water-wait'){
  // Search: deliberate sweeping gaze across the passage with natural fixation holds at each extreme.
  const s=Math.sin(joe.age*1.22),held=Math.sign(s)*smooth(Math.abs(s)*1.55);
  t.chestPitch=.082+.014*Math.sin(time*1.85)*wave;t.headYaw=.46*held*wave;t.chestYaw=.18*held*wave;t.chestRoll=.028*held*wave;t.headPitch=-.035+.018*Math.cos(joe.age*2.44)*wave;t.intent='search';return t;
 }
 // Normal patrolling stride: calm breathing and natural contrapposto shoulder/chest cadence.
 const patrolStride=clamp((joe.speed||0)/2.0)*wave,step=((joe.walk||0)/1.16)*Math.PI*2;
 t.chestPitch=.026*patrolStride+.013*Math.sin(time*1.65)*wave*(1-.5*patrolStride);
 t.chestYaw=.042*Math.cos(step)*patrolStride;
 t.chestRoll=.028*Math.sin(step)*patrolStride;
 t.headYaw=-.026*Math.cos(step)*patrolStride;
 return t;
}
export function createBodyLanguage(){
 const now=Object.fromEntries(KEYS.map(k=>[k,0]));let wasSeen=false,changedAt=-9,lost=false,fresh=true;now.intent='idle';
 return {
  reset(){fresh=true;wasSeen=false;changedAt=-9;lost=false;},
  update(joe,time,dt,reduced=false){
   const seen=joe.seen===true&&!['absent','enter','blocked'].includes(joe.phase);
   if(fresh){wasSeen=seen;changedAt=-9;lost=false;}
   if(seen!==wasSeen){wasSeen=seen;changedAt=time;lost=!seen;}
   const target=bodyLanguageTarget(joe,{seen,since:time-changedAt,lost,time,reduced}),ease=fresh?1:1-Math.exp(-dt*(target.intent==='spot'?16:7.5));fresh=false;
   for(const k of KEYS)now[k]+=(target[k]-now[k])*ease;
   now.intent=target.intent;now.active=KEYS.some(k=>Math.abs(now[k])>.0005);
   return now;
  }
 };
}
