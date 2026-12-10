// Joe's spoken lines outside the Final Cut. Every clip is the recorded form of
// a line the game already shows as text, looked up by that text, so captions
// and voice cannot drift apart: a line with no clip is simply silent.
//
// Clips are built by tools/build-joe-voice.mjs from the dialogue modules. In
// the browser, clips listed in index.txt are pre-fetched politely into an
// in-memory ArrayBuffer cache and played through a Web Audio spatial chain
// (occlusion low-pass -> distance gain -> stereo panner + subtle slapback echo),
// falling back smoothly to HTML Audio when Web Audio decoding is unavailable.

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/** Text as spoken: no speaker label, quotation marks or extra spacing. */
export function spokenText(text){
 return String(text??'').replace(/^\s*JOE\s*:\s*/i,'').replace(/[“”"]/g,'').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();
}
/** Stable clip name for a line (FNV-1a over its spoken text). */
export function voiceClipId(text){
 const spoken=spokenText(text).toLowerCase();let hash=0x811c9dc5;
 for(let i=0;i<spoken.length;i++){hash^=spoken.charCodeAt(i);hash=Math.imul(hash,0x01000193);}
 return (hash>>>0).toString(16).padStart(8,'0');
}

const BASE=new URL('./assets/audio/joe-voice/',import.meta.url);
let available=null,whisperedIds=null,prefetchScheduled=false,sharedCtx=null,gestureBound=false;
const bufferCache=new Map();

function clipIndex(){
 // One small text file lists the clips that exist, so a line without a
 // recording never causes a failed request.
 return available??=fetch(new URL('index.txt',BASE),{cache:'no-cache'}).then(response=>response.ok?response.text():'').then(text=>new Set(text.split(/\s+/).filter(Boolean))).catch(()=>new Set());
}

function whisperedIndex(){
 // Clips recorded as intimate whispered takes vs. synthesized intercom takes.
 return whisperedIds??=fetch(new URL('whispered.txt',BASE),{cache:'no-cache'}).then(response=>response.ok?response.text():'').then(text=>new Set(text.split(/\s+/).filter(Boolean))).catch(()=>new Set());
}

function fetchClipBuffer(id){
 if(bufferCache.has(id))return bufferCache.get(id);
 const pending=fetch(new URL(id+'.ogg',BASE),{cache:'no-cache'}).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
 bufferCache.set(id,pending);
 return pending;
}

function scheduleIdleManifestWarm(){
 if(prefetchScheduled||typeof window==='undefined'||typeof fetch!=='function')return;
 prefetchScheduled=true;
 setTimeout(()=>{clipIndex();whisperedIndex();},1400);
}

function bindGestureUnlock(){
 if(gestureBound||typeof document==='undefined')return;
 gestureBound=true;
 const unlock=()=>{
  if(sharedCtx?.state==='suspended')sharedCtx.resume().catch(()=>{});
 };
 for(const evt of ['pointerdown','keydown','click'])document.addEventListener(evt,unlock,{capture:true,passive:true});
}

function getSharedContext(){
 if(sharedCtx)return sharedCtx;
 const Ctor=globalThis.AudioContext||globalThis.webkitAudioContext;
 if(!Ctor)return null;
 try{sharedCtx=new Ctor();bindGestureUnlock();}catch{sharedCtx=null;}
 return sharedCtx;
}

// One loudness for Joe in every chapter, set by how he sounds on Night Order.
// Position is carried by stereo pan and the occlusion filter; range only eases
// him down to RANGE_FLOOR, so a far-off line is never quieter than that.
export const JOE_VOICE_VOLUME=.9;
const RANGE_FALLOFF=.012,RANGE_FLOOR=.85,PAN_LIMIT=.85;
// Master volume quietens Joe along with everything else. At the campaign's
// default Master (the `volume` default in preference-store.js) he stays at
// JOE_VOICE_VOLUME, and a louder Master never pushes him past it.
export const MASTER_VOLUME_DEFAULT=.72;
/** Joe's share of a Master volume setting: 1 at the default, 0 when silent. */
export function joeMasterScale(master){const v=Number(master);return Number.isFinite(v)?clamp(v/MASTER_VOLUME_DEFAULT,0,1):1;}
/** Gain and pan for a line heard `distance` metres away at stereo `pan`. */
export function joeVoiceMix(meta={},{volume=JOE_VOICE_VOLUME,intercom=false}={}){
 const distance=Math.max(0,Number(meta?.distance)||0);
 return {
  gain:clamp(volume*(intercom?.94:1.04)*Math.max(RANGE_FLOOR,1/(1+distance*RANGE_FALLOFF)),0,1.5),
  pan:clamp(Number(meta?.pan)||0,-PAN_LIMIT,PAN_LIMIT),
 };
}

function normalizeMeta(meta={}){
 return {
  pan:clamp(Number(meta?.pan)||0,-1,1),
  distance:Math.max(0,Number(meta?.distance)||0),
  occluded:!!meta?.occluded,
  cavern:!!meta?.cavern,
 };
}

/**
 * One voice at a time. say() replaces whatever Joe was saying; an array is
 * spoken in order. muted() is read when each clip starts and while it plays.
 * level() is the Master volume share (joeMasterScale), read when a line is placed.
 */
export function createJoeVoice({muted=()=>false,volume=.9,level=()=>1,context=null,destination=null,preloadLines=null,prefetch=true}={}){
 const levelScale=()=>{const v=Number(level?.());return Number.isFinite(v)?clamp(v,0,1):1;};
 let audio=null,activeSource=null,queue=[],token=0,spoken=0,skipped=0,last=null,lastDelivery='none',disposed=false;
 let currentMeta=normalizeMeta(),graph=null;
 const decodedCache=new Map();

 if(prefetch)scheduleIdleManifestWarm();

 function resolveContext(){
  const provided=typeof context==='function'?context():context;
  return provided||getSharedContext();
 }

 function ensureGraph(ctx){
  if(!ctx||typeof ctx.createGain!=='function'||typeof ctx.createBiquadFilter!=='function')return null;
  const dest=(typeof destination==='function'?destination():destination)||ctx.destination;
  if(graph&&graph.ctx===ctx&&graph.dest===dest)return graph;
  if(graph)teardownGraph();
  try{
   const highpass=ctx.createBiquadFilter();
   highpass.type='highpass';
   highpass.frequency.value=140;
   highpass.Q.value=.7;

   const hornPeak=ctx.createBiquadFilter();
   hornPeak.type='peaking';
   hornPeak.frequency.value=1380;
   hornPeak.Q.value=1.6;
   hornPeak.gain.value=0;

   const filter=ctx.createBiquadFilter();
   filter.type='lowpass';
   filter.frequency.value=4600;

   const gain=ctx.createGain();
   gain.gain.value=volume;

   const panner=typeof ctx.createStereoPanner==='function'?ctx.createStereoPanner():ctx.createGain();
   if(panner.pan)panner.pan.value=0;

   // Subtle exterior/intercom slapback echo
   const delay=ctx.createDelay(1.0);
   delay.delayTime.value=.115;
   const echoFilter=ctx.createBiquadFilter();
   echoFilter.type='lowpass';
   echoFilter.frequency.value=1400;
   const feedback=ctx.createGain();
   feedback.gain.value=.14;
   const wet=ctx.createGain();
   wet.gain.value=.11;

   highpass.connect(hornPeak);
   hornPeak.connect(filter);
   filter.connect(gain);
   gain.connect(panner);
   gain.connect(delay);
   delay.connect(echoFilter);
   echoFilter.connect(feedback);
   feedback.connect(delay);
   echoFilter.connect(wet);
   wet.connect(panner);
   panner.connect(dest);

   graph={ctx,dest,highpass,hornPeak,filter,gain,panner,delay,echoFilter,feedback,wet,intercom:false};
   return graph;
  }catch{
   return null;
  }
 }

 function teardownGraph(){
  if(!graph)return;
  for(const k of ['highpass','hornPeak','filter','gain','panner','delay','echoFilter','feedback','wet']){try{graph[k]?.disconnect();}catch{}}
  graph=null;
 }

 function applySpatial(g,meta,intercom=g?.intercom===true){
  if(!g)return;
  g.intercom=intercom;
  const t=g.ctx.currentTime||0;
  const mix=joeVoiceMix(meta,{volume,intercom});
  const hpHz=intercom?430:135;
  const peakDb=intercom?4.2:0;
  const targetHz=intercom?(meta.occluded?1250:2550):(meta.occluded?1450:4600);
  const targetGain=mix.gain*levelScale();
  const delaySec=meta.cavern?.132:(intercom?.148:.112);
  const echoHz=meta.cavern?1200:(intercom?1650:1400);
  const fbGain=meta.cavern?.21:(intercom?.18:.13);
  const wetGain=meta.cavern?.16:(intercom?.15:.10);
  const setParam=(param,val,tau=.03)=>{
   if(!param)return;
   if(typeof param.setTargetAtTime==='function')param.setTargetAtTime(val,t,tau);
   else param.value=val;
  };
  setParam(g.highpass.frequency,hpHz,.03);
  setParam(g.hornPeak.gain,peakDb,.03);
  setParam(g.filter.frequency,targetHz,.04);
  setParam(g.gain.gain,targetGain,.03);
  if(g.panner.pan)setParam(g.panner.pan,mix.pan,.03);
  setParam(g.delay.delayTime,delaySec,.03);
  setParam(g.echoFilter.frequency,echoHz,.04);
  setParam(g.feedback.gain,fbGain,.04);
  setParam(g.wet.gain,wetGain,.04);
 }

 function playIntercomKeyClick(g,amp=.016){
  if(!g?.ctx||typeof g.ctx.createOscillator!=='function')return;
  try{
   const t=g.ctx.currentTime||0,osc=g.ctx.createOscillator(),clickGain=g.ctx.createGain();
   osc.type='triangle';
   osc.frequency.setValueAtTime(1680,t);
   osc.frequency.exponentialRampToValueAtTime(620,t+.016);
   clickGain.gain.setValueAtTime(.0001,t);
   clickGain.gain.linearRampToValueAtTime(amp,t+.003);
   clickGain.gain.exponentialRampToValueAtTime(.0001,t+.018);
   osc.connect(clickGain);
   clickGain.connect(g.panner);
   osc.start(t);
   osc.stop(t+.022);
  }catch{}
 }

 async function decodeClip(ctx,id){
  let byCtx=decodedCache.get(ctx);
  if(!byCtx){byCtx=new Map();decodedCache.set(ctx,byCtx);}
  if(byCtx.has(id))return byCtx.get(id);
  const raw=await fetchClipBuffer(id);
  if(!raw||typeof ctx.decodeAudioData!=='function')return null;
  try{
   const audioBuffer=await ctx.decodeAudioData(raw.slice(0));
   if(!disposed)byCtx.set(id,audioBuffer);
   return audioBuffer;
  }catch{
   return null;
  }
 }

 async function preload(lines){
  if(typeof fetch!=='function'||!lines)return 0;
  const flat=(Array.isArray(lines)?lines.flat(3):[lines]).map(spokenText).filter(Boolean);
  if(!flat.length)return 0;
  const index=await clipIndex();
  const ids=[];
  const seenIds=new Set();
  for(const text of flat){
   const id=voiceClipId(text);
   if(index.has(id)&&!seenIds.has(id)){seenIds.add(id);ids.push(id);}
  }
  const queueIds=[...ids];
  const workers=Array.from({length:Math.min(4,queueIds.length)},async()=>{
   while(queueIds.length&&!disposed){
    await fetchClipBuffer(queueIds.shift());
   }
  });
  await Promise.allSettled(workers);
  return ids.length;
 }

 if(preloadLines&&typeof window!=='undefined'){
  const idle=window.requestIdleCallback?fn=>window.requestIdleCallback(fn,{timeout:1200}):fn=>setTimeout(fn,120);
  setTimeout(()=>idle(()=>{if(!disposed)preload(preloadLines).catch(()=>{});}),1200);
 }else if(preloadLines){
  Promise.resolve().then(()=>preload(preloadLines)).catch(()=>{});
 }

 function stop(){
  token++;queue=[];
  if(activeSource){
   const s=activeSource;activeSource=null;
   s.onended=null;
   try{s.stop();}catch{}
   try{s.disconnect();}catch{}
  }
  if(audio){audio.onended=audio.onerror=null;audio.pause();audio=null;}
 }

 async function playWebAudio(id,meta,mine,isFirstInUtterance=false){
  const ctx=resolveContext();
  if(!ctx||typeof fetch!=='function')return false;
  if(ctx.state==='suspended'&&typeof ctx.resume==='function'){
   await Promise.race([ctx.resume().catch(()=>{}),new Promise(r=>setTimeout(r,55))]);
  }
  if(mine!==token||muted()||ctx.state!=='running')return false;
  const g=ensureGraph(ctx);
  if(!g)return false;
  const [buffer,whispers]=await Promise.all([decodeClip(ctx,id),whisperedIndex()]);
  if(mine!==token||muted()||!buffer)return false;
  const intercom=whispers.size>0&&!whispers.has(id);
  lastDelivery=intercom?'intercom':'whisper';
  applySpatial(g,currentMeta,intercom);
  if(intercom&&isFirstInUtterance&&!meta.cavern)playIntercomKeyClick(g,.016);
  const src=ctx.createBufferSource();
  src.buffer=buffer;
  src.connect(g.highpass);
  activeSource=src;
  spoken++;
  await new Promise(resolve=>{
   src.onended=()=>{
    try{src.disconnect();}catch{}
    if(activeSource===src)activeSource=null;
    resolve();
   };
   try{src.start(0);}catch{if(activeSource===src)activeSource=null;resolve();}
  });
  return true;
 }

 async function playHtmlAudio(id,meta,mine){
  if(typeof Audio!=='function'||mine!==token||muted())return false;
  const clip=new Audio(new URL(id+'.ogg',BASE).href);
  clip.volume=clamp(joeVoiceMix(meta,{volume}).gain*levelScale(),0,1);
  audio=clip;
  await new Promise(resolve=>{clip.onended=clip.onerror=resolve;clip.play().then(()=>{spoken++;},resolve);});
  if(audio===clip)audio=null;
  return true;
 }

 async function next(mine){
  let lineIndex=0;
  while(mine===token&&queue.length&&!disposed){
   const text=queue.shift(),id=voiceClipId(text),[index,whispers]=await Promise.all([clipIndex(),whisperedIndex()]);
   if(mine!==token||disposed)return;
   if(!index.has(id)||muted()){skipped++;continue;}
   last=spokenText(text);
   const isFirst=lineIndex++===0;
   const playedWeb=await playWebAudio(id,currentMeta,mine,isFirst);
   if(!playedWeb&&mine===token&&!muted()&&!disposed){
    lastDelivery=whispers.size>0&&!whispers.has(id)?'intercom':'whisper';
    await playHtmlAudio(id,currentMeta,mine);
   }
  }
 }

 return {
  say(lines,meta){
   if(disposed)return;
   const list=(Array.isArray(lines)?lines:[lines]).filter(line=>spokenText(line));
   stop();
   currentMeta=normalizeMeta(meta);
   if(!list.length)return;
   queue=list;
   next(token);
  },
  updateSpatial(meta){
   // Safe to call every frame: it only reschedules while a line is playing
   // and the source has audibly moved.
   if(!activeSource)return;
   const next=normalizeMeta({...currentMeta,...meta});
   const moved=Math.abs(next.pan-currentMeta.pan)>.02||Math.abs(next.distance-currentMeta.distance)>.5||next.occluded!==currentMeta.occluded||next.cavern!==currentMeta.cavern;
   if(!moved)return;
   currentMeta=next;
   if(graph)applySpatial(graph,currentMeta);
  },
  preload,
  stop,
  /** Call when the mute setting changes or play is paused. */
  refresh(){if((audio||activeSource)&&muted())stop();},
  dispose(){disposed=true;stop();teardownGraph();decodedCache.clear();},
  stats:()=>({
   spoken,
   skipped,
   speaking:!!(audio||activeSource),
   last,
   delivery:lastDelivery,
   cached:bufferCache.size,
   engine:activeSource?'webaudio':audio?'html-audio':'idle',
   spatial:{...currentMeta},
  }),
 };
}
