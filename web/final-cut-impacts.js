import {SWALE} from './final-cut-course.js';
import {createImpactSynth} from './impact-synth.js';

// One-shot physical sounds for the final round, synthesised into the chapter's
// effects bus (so the effects and master sliders, mute and pause all apply).
// Each is the sound of something the player can see happen: the rig smashing a
// hydrant and shearing a wing, wrenching free, sliding and bogging in the
// swale, a breaker thrown, a ball struck or picked up, a ball hitting Joe.
// Presentation only: it reads the run's events, never writes.

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/** Every event type this layer voices. */
export const IMPACT_EVENTS=['mired','tear-free','slip','victory','basin-full','blackout','chip','ball-refill','ball-recovered','joe-struck','joe-finished'];

export function createFinalCutImpacts(){
 let ctx=null,synth=null,owner=null;
 const heard=new Set(),stats={attached:false,played:0,voices:0,last:null,counts:{}};
 // Recipes below are written against these four; they resolve once attached.
 const rush=o=>synth.rush(o),tone=o=>synth.tone(o),clang=o=>synth.clang(o),thud=(...a)=>synth.thud(...a);

 function attach(graph){
  if(ctx||!graph?.ctx||!graph.buses?.effects)return;
  ctx=graph.ctx;synth=createImpactSynth(ctx,graph.buses.effects);
  stats.attached=true;
 }

 const RECIPES={
  // The rig smashes a pressurised hydrant and a cutting wing shears off: the
  // hit, the steel tearing, then the wing coming down and settling.
  mired(at,pan,g,e){
   const heavy=e.stage>=2?.86:1; // the second, bare-frame hit sits lower
   thud(at,96*heavy,36,.34,.36*g,pan);
   rush({at,from:2600,to:280,dur:.3,level:.3*g,pan});
   clang({at,base:310*heavy,dur:1.15,level:.075*g,pan});
   tone({at:at+.07,wave:'sawtooth',from:1420*heavy,to:500,dur:.46,level:.05*g,pan,cut:3600,attack:.02});
   rush({at:at+.07,type:'bandpass',q:4,from:3200,to:1150,dur:.5,level:.15*g,pan,attack:.02});
   thud(at+.64,72,42,.2,.24*g,pan*.8);
   clang({at:at+.64,base:420*heavy,dur:.62,level:.05*g,pan:pan*.8});
   clang({at:at+.9,base:565*heavy,dur:.34,level:.028*g,pan:pan*.7});
   rush({at:at+.98,type:'highpass',from:2400,to:1800,dur:.24,level:.035*g,pan:pan*.7,attack:.02});
  },
  // Joe wrenches the rig out of the geyser: strained steel, then it lets go.
  'tear-free'(at,pan,g){
   tone({at,wave:'sawtooth',from:68,to:134,dur:.72,level:.15*g,pan,cut:520,attack:.08});
   rush({at:at+.1,type:'bandpass',q:2.4,from:680,to:1550,dur:.52,level:.11*g,pan,attack:.06});
   clang({at:at+.66,base:380,dur:.4,level:.045*g,pan});
   thud(at+.66,84,48,.16,.2*g,pan);
  },
  // Tyres let go on the wet swale bank.
  slip(at,pan,g){
   rush({at,from:620,to:210,dur:.9,level:.15*g,pan,attack:.07});
   rush({at:at+.05,type:'bandpass',q:1.6,from:1500,to:700,dur:.5,level:.05*g,pan,attack:.05});
  },
  // The bare tractor drops into the flooded swale and bogs.
  victory(at,pan,g){
   thud(at,62,30,.52,.34*g,pan);
   rush({at,from:2100,to:240,dur:1.25,level:.28*g,pan,attack:.012});
   rush({at:at+.18,type:'highpass',from:2600,to:1500,dur:.7,level:.06*g,pan,attack:.08});
   rush({at:at+.7,from:420,to:160,dur:1.1,level:.1*g,pan,attack:.2});
  },
  // The swale tops out and spills.
  'basin-full'(at,pan,g){
   rush({at,from:320,to:1250,dur:.8,level:.12*g,pan,attack:.3});
   rush({at:at+.9,from:1250,to:380,dur:1.2,level:.1*g,pan,attack:.1});
  },
  // A breaker handle thrown, and the floodlights winding down.
  blackout(at,pan,g){
   thud(at,150,58,.13,.3*g,pan);
   rush({at,type:'highpass',from:2800,to:2200,dur:.035,level:.2*g,pan,attack:.001});
   tone({at:at+.06,wave:'sawtooth',from:230,to:38,dur:1.15,level:.06*g,pan:pan*.4,cut:900,attack:.02});
  },
  // Club through the grass, face on the ball.
  chip(at,pan,g){
   rush({at,type:'bandpass',q:1.2,from:1100,to:2700,dur:.1,level:.05*g,pan,attack:.02});
   rush({at:at+.02,type:'highpass',from:3200,to:2600,dur:.028,level:.17*g,pan,attack:.001});
   tone({at:at+.02,from:1900,to:1150,dur:.035,level:.08*g,pan,attack:.001});
  },
  // Balls knocking together in the hand.
  'ball-refill'(at,pan,g){
   for(const [i,hz] of [2250,2050,2400].entries())tone({at:at+i*.075,from:hz,to:hz*.8,dur:.03,level:.06*g,pan,attack:.001});
  },
  'ball-recovered'(at,pan,g){
   tone({at,from:2150,to:1700,dur:.03,level:.06*g,pan,attack:.001});
   rush({at,from:900,to:500,dur:.07,level:.03*g,pan,attack:.01});
  },
  // A golf ball finds Joe.
  'joe-struck'(at,pan,g){
   thud(at,185,88,.1,.24*g,pan);
   rush({at,from:1100,to:420,dur:.06,level:.13*g,pan,attack:.002});
  },
  // He goes down onto the grass.
  'joe-finished'(at,pan,g){
   thud(at+.45,84,40,.24,.26*g,pan);
   rush({at:at+.45,from:780,to:300,dur:.34,level:.1*g,pan,attack:.01});
  },
 };
 // Where each sound comes from when the event carries no position.
 const AT_PLAYER=new Set(['chip','ball-refill','ball-recovered']);
 // Mix trims from measured output: the crash is the loudest thing in the
 // round, and low-passed water needs lifting to be heard under the engine.
 const TRIM={mired:1.6,'tear-free':1.4,victory:1.4,slip:2.6,'basin-full':2.6};

 function update(r){
  if(!ctx||ctx.state!=='running')return;
  if(owner!==r){owner=r;heard.clear();}
  if(!['playing','aftermath'].includes(r.mode))return;
  const p=r.player,yaw=p.yaw+(p.rearAngle||0);
  for(const e of r.events){
   const play=RECIPES[e.type];
   if(!play||e.time<r.time-.12)continue;
   const id=e.time+':'+e.type+':'+(e.id||'');
   if(heard.has(id))continue;
   heard.add(id);if(heard.size>64)heard.delete(heard.values().next().value);
   const fixed=e.type==='basin-full'?SWALE:e.type==='victory'||e.type==='slip'?r.rig:null;
   const x=AT_PLAYER.has(e.type)?p.x:e.x??fixed?.x??r.rig.x,y=AT_PLAYER.has(e.type)?p.y:e.y??fixed?.y??r.rig.y;
   const dx=x-p.x,dy=y-p.y,distance=Math.hypot(dx,dy);
   // Big impacts carry across the arena: range thins them, never hides them.
   const pan=clamp((dx*Math.cos(yaw)-dy*Math.sin(yaw))/Math.max(1,distance),-1,1),level=Math.max(.5,1/(1+distance*.035));
   play(ctx.currentTime+.01,pan,level*(TRIM[e.type]||1),e);
   stats.played++;stats.voices=synth.voices();stats.last=e.type;stats.counts[e.type]=(stats.counts[e.type]||0)+1;
  }
 }

 return {attach,update,stats:()=>({...stats,counts:{...stats.counts}})};
}
