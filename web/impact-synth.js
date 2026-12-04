// Synthesised one-shot impacts shared by every chapter: filtered noise, gliding
// tones and struck plate steel, each scheduled on the audio clock. A voice is
//   source -> [filter] -> gain -> pan -> destination
// and disconnects itself when its source ends, so nothing accumulates.

// Struck-metal partials: inharmonic, so it reads as plate steel, not a note.
const PLATE=[1,1.48,2.09,2.76,3.61];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/**
 * @param ctx live AudioContext
 * @param destination node every voice ends at (a category bus)
 * @param seed noise seed, so two layers never share a waveform
 */
export function createImpactSynth(ctx,destination,seed=30211){
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++){seed=(seed*1664525+1013904223)>>>0;data[i]=seed/4294967296*2-1;}
 let voices=0;

 function shape(source,filter,{at,dur,level,pan=0,attack=.004}){
  if(!(level>0))return; // a category slider at zero is silence, not a whisper
  const gain=ctx.createGain(),panner=ctx.createStereoPanner(),end=at+attack+dur;
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.linearRampToValueAtTime(Math.max(.0002,level),at+attack);
  gain.gain.exponentialRampToValueAtTime(.0001,end);
  panner.pan.value=clamp(pan,-1,1);
  if(filter){source.connect(filter);filter.connect(gain);}else source.connect(gain);
  gain.connect(panner);panner.connect(destination);
  source.onended=()=>{source.disconnect();filter?.disconnect();gain.disconnect();panner.disconnect();};
  source.start(at);source.stop(end+.03);voices++;
 }
 /** Filtered noise whose cutoff sweeps from `from` to `to`. */
 function rush(o){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
  source.buffer=noise;source.loop=true;filter.type=o.type||'lowpass';filter.Q.value=o.q??.8;
  filter.frequency.setValueAtTime(o.from,o.at);
  filter.frequency.exponentialRampToValueAtTime(Math.max(20,o.to??o.from),o.at+(o.attack??.004)+o.dur);
  shape(source,filter,o);
 }
 /** Oscillator gliding from `from` to `to`, optionally low-passed at `cut`. */
 function tone(o){
  const source=ctx.createOscillator();let filter=null;
  source.type=o.wave||'sine';source.frequency.setValueAtTime(o.from,o.at);
  source.frequency.exponentialRampToValueAtTime(Math.max(20,o.to??o.from),o.at+(o.attack??.004)+o.dur);
  if(o.cut){filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=o.cut;}
  shape(source,filter,o);
 }
 /** Struck plate steel: decaying inharmonic partials over `base`. */
 function clang({at,base,dur,level,pan}){
  PLATE.forEach((ratio,i)=>tone({at,wave:i%2?'triangle':'square',from:base*ratio,to:base*ratio*.985,dur:dur/(1+i*.45),level:level/(1+i*.8),pan,cut:5200,attack:.002}));
 }
 /** A low body hit dropping from `from` to `to` Hz. */
 const thud=(at,from,to,dur,level,pan)=>tone({at,from,to,dur,level,pan,attack:.003});

 return {rush,tone,clang,thud,now:()=>ctx.currentTime+.01,voices:()=>voices};
}
