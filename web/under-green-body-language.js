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
 if(phase==='absent'||phase==='enter'||phase==='blocked')return t;
 if(phase==='water-recovery'){
  // Recoiling from a spillway jet: heavy wet head/shoulder shake-off as he regains footing.
  const u=clamp((joe.age||0)/.85),shake=Math.sin((joe.age||0)*15)*Math.sin(u*Math.PI)*wave;
  t.chestPitch=.09*(1-u);t.chestRoll=.045*shake;t.headYaw=.16*shake;t.headPitch=.08*(1-u);t.intent='water-recovery';return t;
 }
 if(phase==='windup'){
  // Coils rear shoulder & ribcage back while the blade rises, then drops forward into the cut.
  const a=joe.age,back=smooth(a/.45)*(1-smooth((a-.72)/.2));
  t.chestPitch=-.105*back;t.chestYaw=-.065*back;t.chestRoll=.035*back;t.headPitch=.07*back;t.headYaw=.045*back;t.intent='windup';return t;
 }
 if(phase==='sweep'||phase==='recover'){t.intent=phase;return t;}
 if(phase==='guard'){
  // Restless predator weight shift from boot to boot, head cocked, sizing up the cover gap.
  const w1=Math.sin(time*1.55),w2=Math.sin(time*2.65+.8);
  t.chestPitch=.052+.012*w2*wave;t.chestRoll=(.046*w1+.012*w2)*wave;
  t.headYaw=(.085*Math.sin(time*1.55+.55)+.028*w2)*wave;t.headPitch=-.048+.015*w1*wave;t.intent='guard';return t;
 }
 if(seen){
  // Spot: sharp upright startle, chin rises. Commit: heavy forward drive with phase-lagged shoulder/head counter-rotation.
  const spot=1-smooth(since/.50),commit=smooth((since-.24)/.56),stride=clamp((joe.speed||0)/2.5)*wave;
  const stepPhase=((joe.walk||0)/1.16)*Math.PI*2;
  t.chestPitch=-.15*spot+.122*commit+.018*Math.sin(stepPhase*2-.3)*stride*commit;
  t.headPitch=.135*spot-.090*commit;
  t.chestRoll=(.014*Math.sin(time*3.4)+.036*Math.sin(stepPhase-.25)*stride)*commit*wave;
  t.chestYaw=.054*Math.cos(stepPhase-.25)*stride*commit*wave;
  t.headYaw=-.038*Math.cos(stepPhase-.1)*stride*commit*wave;
  t.intent=spot>.4?'spot':'commit';return t;
 }
 if(lost&&since<2.4){
  // Lose: checks stride, head snaps first into a two-beat corridor scan with chest trailing behind.
  const fade=1-smooth((since-1.65)/.75);
  const scanHead=Math.sin(since*4.1+.22),heldHead=Math.sign(scanHead)*smooth(Math.abs(scanHead)*1.42);
  const scanChest=Math.sin(since*4.1-.18),heldChest=Math.sign(scanChest)*smooth(Math.abs(scanChest)*1.25);
  t.chestPitch=.078*fade;t.headYaw=.58*heldHead*fade*wave;t.chestYaw=.19*heldChest*fade*wave;
  t.chestRoll=.030*heldChest*fade*wave;t.headPitch=(-.032+.022*Math.cos(since*4.1))*fade;t.intent='lose';return t;
 }
 if(phase==='water-wait'){
  // Stopped at a surging channel: glares down at the boiling jets, then up across to the far bank.
  const lookCycle=Math.sin(joe.age*1.75),bankGlance=smooth((lookCycle+.2)/.9);
  t.chestPitch=.095-.035*bankGlance;t.chestRoll=.036*Math.sin(time*1.35)*wave;
  t.headPitch=(.115-.145*bankGlance)*wave;t.headYaw=.14*Math.sin(joe.age*.95)*wave;
  t.chestYaw=.05*Math.sin(joe.age*.95-.3)*wave;t.intent='water-wait';return t;
 }
 if(phase==='search'){
  // Search: saccadic gaze sweep across the tunnel with fixation holds and head-leads-chest lag.
  const sHead=Math.sin(joe.age*1.22+.18),heldHead=Math.sign(sHead)*smooth(Math.abs(sHead)*1.62);
  const sChest=Math.sin(joe.age*1.22-.16),heldChest=Math.sign(sChest)*smooth(Math.abs(sChest)*1.35);
  const microDrift=.024*Math.sin(time*2.9)*wave;
  t.chestPitch=.084+.015*Math.sin(time*1.75)*wave;
  t.headYaw=(.48*heldHead+microDrift)*wave;t.chestYaw=.20*heldChest*wave;
  t.chestRoll=.030*heldChest*wave;t.headPitch=-.036+.022*Math.cos(joe.age*2.44)*wave;t.intent='search';return t;
 }
 // Normal patrolling stride: calm asymmetric breathing and phase-lagged contrapposto cadence.
 const patrolStride=clamp((joe.speed||0)/2.0)*wave,step=((joe.walk||0)/1.16)*Math.PI*2;
 t.chestPitch=.028*patrolStride+.014*Math.sin(time*1.65-.2*Math.cos(time*1.65))*wave*(1-.45*patrolStride);
 t.chestYaw=.046*Math.cos(step-.25)*patrolStride;
 t.chestRoll=.030*Math.sin(step-.25)*patrolStride;
 t.headYaw=-.030*Math.cos(step-.08)*patrolStride;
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
