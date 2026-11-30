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
let available=null,prefetchScheduled=false,sharedCtx=null,gestureBound=false;
const bufferCache=new Map();

function clipIndex(){
 // One small text file lists the clips that exist, so a line without a
 // recording never causes a failed request.
 return available??=fetch(new URL('index.txt',BASE)).then(response=>response.ok?response.text():'').then(text=>new Set(text.split(/\s+/).filter(Boolean))).catch(()=>new Set());
}

function fetchClipBuffer(id){
 if(bufferCache.has(id))return bufferCache.get(id);
 const pending=fetch(new URL(id+'.ogg',BASE)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
 bufferCache.set(id,pending);
 return pending;
}

function scheduleIdlePrefetch(){
 if(prefetchScheduled||typeof window==='undefined'||typeof fetch!=='function')return;
 prefetchScheduled=true;
 const idle=window.requestIdleCallback?fn=>window.requestIdleCallback(fn,{timeout:800}):fn=>setTimeout(fn,24);
 setTimeout(async()=>{
  const index=await clipIndex(),ids=[...index];
  let cursor=0;
  function pump(){
   if(cursor>=ids.length)return;
   const batch=[];
   while(cursor<ids.length&&batch.length<2){
    const id=ids[cursor++];
    if(!bufferCache.has(id))batch.push(fetchClipBuffer(id));
   }
   Promise.allSettled(batch).then(()=>idle(pump));
  }
  idle(pump);
 },1400);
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
 */
export function createJoeVoice({muted=()=>false,volume=.9,context=null,destination=null,preloadLines=null,prefetch=true}={}){
 let audio=null,activeSource=null,queue=[],token=0,spoken=0,skipped=0,last=null,disposed=false;
 let currentMeta=normalizeMeta(),graph=null;
 const decodedCache=new Map();

 if(prefetch)scheduleIdlePrefetch();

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
   const filter=ctx.createBiquadFilter();
   filter.type='lowpass';
   filter.frequency.value=3200;

   const gain=ctx.createGain();
   gain.gain.value=volume;

   const panner=typeof ctx.createStereoPanner==='function'?ctx.createStereoPanner():ctx.createGain();
   if(panner.pan)panner.pan.value=0;

   // Subtle exterior slapback echo: DelayNode 115ms -> lowpass 1400Hz -> feedback .14 -> wet .11
   const delay=ctx.createDelay(1.0);
   delay.delayTime.value=.115;
   const echoFilter=ctx.createBiquadFilter();
   echoFilter.type='lowpass';
   echoFilter.frequency.value=1400;
   const feedback=ctx.createGain();
   feedback.gain.value=.14;
   const wet=ctx.createGain();
   wet.gain.value=.11;

   filter.connect(gain);
   gain.connect(panner);
   gain.connect(delay);
   delay.connect(echoFilter);
   echoFilter.connect(feedback);
   feedback.connect(delay);
   echoFilter.connect(wet);
   wet.connect(panner);
   panner.connect(dest);

   graph={ctx,dest,filter,gain,panner,delay,echoFilter,feedback,wet};
   return graph;
  }catch{
   return null;
  }
 }

 function teardownGraph(){
  if(!graph)return;
  for(const k of ['filter','gain','panner','delay','echoFilter','feedback','wet']){try{graph[k]?.disconnect();}catch{}}
  graph=null;
 }

 function applySpatial(g,meta){
  if(!g)return;
  const t=g.ctx.currentTime||0;
  const atten=1/(1+meta.distance*.045);
  const targetHz=meta.occluded?1350:3200;
  const targetGain=clamp(volume*atten,0,1.5);
  const delaySec=meta.cavern?.132:.115;
  const echoHz=meta.cavern?1200:1400;
  const fbGain=meta.cavern?.21:.14;
  const wetGain=meta.cavern?.16:.11;
  const setParam=(param,val,tau=.03)=>{
   if(!param)return;
   if(typeof param.setTargetAtTime==='function')param.setTargetAtTime(val,t,tau);
   else param.value=val;
  };
  setParam(g.filter.frequency,targetHz,.04);
  setParam(g.gain.gain,targetGain,.03);
  if(g.panner.pan)setParam(g.panner.pan,meta.pan,.03);
  setParam(g.delay.delayTime,delaySec,.03);
  setParam(g.echoFilter.frequency,echoHz,.04);
  setParam(g.feedback.gain,fbGain,.04);
  setParam(g.wet.gain,wetGain,.04);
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
  let count=0;
  await Promise.allSettled(flat.map(text=>{
   const id=voiceClipId(text);
   if(!index.has(id))return Promise.resolve();
   count++;
   return fetchClipBuffer(id);
  }));
  return count;
 }

 if(preloadLines)Promise.resolve().then(()=>preload(preloadLines)).catch(()=>{});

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

 async function playWebAudio(id,meta,mine){
  const ctx=resolveContext();
  if(!ctx||typeof fetch!=='function')return false;
  if(ctx.state==='suspended'&&typeof ctx.resume==='function'){
   await Promise.race([ctx.resume().catch(()=>{}),new Promise(r=>setTimeout(r,55))]);
  }
  if(mine!==token||muted()||ctx.state!=='running')return false;
  const g=ensureGraph(ctx);
  if(!g)return false;
  const buffer=await decodeClip(ctx,id);
  if(mine!==token||muted()||!buffer)return false;
  applySpatial(g,meta);
  const src=ctx.createBufferSource();
  src.buffer=buffer;
  src.connect(g.filter);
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
  const atten=1/(1+meta.distance*.045);
  const clip=new Audio(new URL(id+'.ogg',BASE).href);
  clip.volume=clamp(volume*atten*(meta.occluded?.72:1),0,1);
  audio=clip;
  await new Promise(resolve=>{clip.onended=clip.onerror=resolve;clip.play().then(()=>{spoken++;},resolve);});
  if(audio===clip)audio=null;
  return true;
 }

 async function next(mine){
  while(mine===token&&queue.length&&!disposed){
   const text=queue.shift(),id=voiceClipId(text),index=await clipIndex();
   if(mine!==token||disposed)return;
   if(!index.has(id)||muted()){skipped++;continue;}
   last=spokenText(text);
   const playedWeb=await playWebAudio(id,currentMeta,mine);
   if(!playedWeb&&mine===token&&!muted()&&!disposed){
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
   currentMeta=normalizeMeta({...currentMeta,...meta});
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
   cached:bufferCache.size,
   engine:activeSource?'webaudio':audio?'html-audio':'idle',
   spatial:{...currentMeta},
  }),
 };
}
