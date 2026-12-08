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
export const IMPACT_EVENTS=['mired','tear-free','slip','victory','basin-full','blackout','chip','ball-refill','ball-recovered','joe-struck','joe-finished','joe-bloat','joe-exploded'];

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
  // A golf ball slams into Joe: crisp urethane crack, heavy gut/rib thud, brass belt rattle & boot scuff.
  'joe-struck'(at,pan,g,e){
   const hitN=e?.hits||1,heavy=hitN>=2?1.12:1;
   tone({at,from:1420,to:410,dur:.045,level:.14*g,pan,attack:.001});
   rush({at,type:'highpass',from:2900,to:980,dur:.055,level:.18*g,pan,attack:.001});
   thud(at,196*heavy,58,.16,.32*g,pan);
   clang({at:at+.03,base:880,dur:.26,level:.035*g,pan});
   rush({at:at+.18,from:640,to:240,dur:.22,level:.09*g,pan,attack:.02});
   if(hitN>=2)thud(at+.32,96,44,.18,.18*g,pan);
  },
  // Third hit: chest-caving strike, buckling to knees (+0.52s), then heavy timber-fall onto wet turf (+1.38s).
  'joe-finished'(at,pan,g){
   tone({at,from:1380,to:360,dur:.05,level:.16*g,pan,attack:.001});
   thud(at,182,48,.22,.36*g,pan);
   thud(at+.52,102,44,.20,.24*g,pan);
   rush({at:at+.52,from:680,to:260,dur:.24,level:.09*g,pan,attack:.015});
   thud(at+1.38,84,32,.34,.36*g,pan);
   rush({at:at+1.38,from:920,to:240,dur:.44,level:.16*g,pan,attack:.01});
   clang({at:at+1.41,base:760,dur:.32,level:.035*g,pan});
  },
  // Pressurized grass-stuffed bloat (+1.55s..4.20s): taut wool/canvas seams straining, rustling grass & accelerating pressure pulses.
  'joe-bloat'(at,pan,g){
   tone({at,wave:'triangle',from:54,to:195,dur:.85,level:.18*g,pan,cut:620,attack:1.65});
   rush({at:at+.15,type:'bandpass',q:3.2,from:820,to:3800,dur:.75,level:.20*g,pan,attack:1.72});
   for(const [dt,hz,lvl]of [[.22,74,.15],[.74,84,.18],[1.18,96,.21],[1.54,110,.24],[1.84,126,.27],[2.08,144,.30],[2.28,166,.33],[2.44,192,.36]]){
    thud(at+dt,hz,42,.12,lvl*g,pan);
   }
  },
  // Huge pressurized grass-catcher POP (+4.20s): compact 8-voice recipe (zero WebAudio node-allocation spike!)
  'joe-exploded'(at,pan,g){
   // 1-3: Snappy hollow canvas/turf POP + sub-bass chest thump + crisp seam/thatch burst transient
   tone({at,wave:'sine',from:345,to:52,dur:.15,level:.44*g,pan,attack:.002});
   thud(at,114,28,.46,.44*g,pan);
   rush({at,type:'bandpass',q:1.7,from:2700,to:680,dur:.19,level:.36*g,pan,attack:.002});
   // 4-5: Wide stereo billowing grass-clipping & seed-fluff rustle shower
   rush({at:at+.04,type:'highpass',from:2300,to:1380,dur:1.52,level:.25*g,pan:clamp(pan-.26,-1,1),attack:.06});
   rush({at:at+.06,type:'bandpass',q:1.35,from:3050,to:1050,dur:1.68,level:.25*g,pan:clamp(pan+.26,-1,1),attack:.08});
   // 6: Single bright brass buckle/whistle pop ping (replaces 15-oscillator triple clang!)
   tone({at:at+.03,wave:'triangle',from:760,to:710,dur:.34,level:.08*g,pan,cut:2600,attack:.003});
   // 7-8: Two staggered boot/sod-plug thuds landing on the putting green
   thud(at+.72,94,38,.16,.20*g,clamp(pan-.32,-1,1));
   thud(at+1.06,84,36,.15,.16*g,clamp(pan+.34,-1,1));
  },
  // Landed Estate Two-Way Walkie-Talkie PTT key-up squelch & carrier static bed in the grass clippings pile!
  'joe-radio-open'(at,pan,g){
   tone({at,wave:'sine',from:1540,to:1540,dur:.035,level:.11*g,pan,attack:.002});
   tone({at:at+.038,wave:'sine',from:1860,to:1860,dur:.042,level:.12*g,pan,attack:.002});
   rush({at:at+.05,type:'bandpass',q:2.2,from:1950,to:1650,dur:.14,level:.22*g,pan,attack:.003});
   rush({at:at+.14,type:'bandpass',q:1.8,from:1600,to:1450,dur:3.8,level:.042*g,pan,attack:.08});
  },
  'joe-radio-close'(at,pan,g){
   rush({at,type:'bandpass',q:2.4,from:2150,to:1300,dur:.16,level:.24*g,pan,attack:.002});
   tone({at:at+.06,wave:'triangle',from:920,to:420,dur:.05,level:.09*g,pan,attack:.002});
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
