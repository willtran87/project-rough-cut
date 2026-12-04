import {BASINS,FAIRWAY_HYDRANTS,VALVES,BASIN_TIMING as T,BREAKER,BLACKOUT} from './final-cut-basin-layout.js';

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const VALVE_CRANK_SECONDS=0;
export const basinById=id=>BASINS.find(b=>b.id===id)||null;
export const SWALE_BASIN=basinById('swale');
export {FAIRWAY_HYDRANTS};

// Earned wing-shearing hydrant ruptures persist across checkpoint retries.
export function createBasins(saved,won=false){
 const spent=Array.isArray(saved?.spent)?saved.spent.filter(id=>FAIRWAY_HYDRANTS.some(b=>b.id===id)).slice(0,2):[];
 const stage=won?2:spent.length;
 return Object.fromEntries(BASINS.map(b=>{
  if(b.final)return [b.id,{state:stage>=2?'full':stage===1?'filling':'dry',level:stage>=2?1:stage===1?.5:0,age:0,crank:0,notch:0,clangedAt:-99}];
  const hit=won||spent.includes(b.id);
  return [b.id,{state:hit?'spent':'dry',level:hit?1:0,age:0,crank:0,notch:0,clangedAt:-99}];
 }));
}
export const basinSnapshot=r=>({spent:FAIRWAY_HYDRANTS.filter(b=>r.basins[b.id]?.state==='spent').map(b=>b.id)});
/** How many cutting wings have been sheared on pressurized hydrants: 0, 1 or 2. */
export const stageOf=r=>Math.min(2,FAIRWAY_HYDRANTS.filter(b=>r.basins[b.id]?.state==='spent').length);
export const flowing=r=>BASINS.find(b=>['filling','full','spent'].includes(r.basins[b.id]?.state))||null;
export const swaleArmed=r=>r.won||stageOf(r)>=2||r.basins.swale?.state==='full';

export function valveState(r,b){
 if(!b)return {ok:false,label:'',note:''};
 const s=r.basins[b.id],stage=stageOf(r);
 if(!r.pump)return {ok:false,label:`${b.shortName||b.name} · pump not primed`,note:'No water pressure yet. Prime the pump in the pump shelter first.'};
 if(b.final){
  if(stage>=2||s.state==='full')return {ok:false,label:'Nursery Swale · FLOODED & ARMED',note:'The Nursery Swale is overflowing! Bait Joe across it from the west bank or ring the Grounds Bell.'};
  return {ok:false,label:`Swale pressure gauge · ${stage}/2 hydrants ruptured`,note:`Bait Joe into smashing ${2-stage} more glowing fairway hydrant${stage===1?'':'s'} to flood the Nursery Swale.`};
 }
 if(s.state==='spent')return {ok:false,label:`${b.shortName} · ruptured geyser active`,note:'Already sheared off — mainline pressure is feeding the Nursery Swale.'};
 const cooling=r.time-(s.clangedAt??-99)<2.5;
 if(cooling)return {ok:false,label:`${b.shortName} · ringing! Clear the line!`,note:'Joe heard the hydrant bell — step off the charge line or slide into the sand bunker!'};
 return {ok:true,label:`Clang ${b.shortName} bell · bait Joe’s charge`,note:''};
}

export function ringHydrant(r,b,event,byBall=false){
 if(!b||b.final||!r.pump||r.basins[b.id]?.state==='spent')return false;
 const s=r.basins[b.id];s.clangedAt=r.time;
 r.lure={x:b.x,y:b.y,source:byBall?'golf ball':'hydrant clang',hydrant:b.id,time:r.time,trap:false};
 r.lastNoise={x:b.x,y:b.y,time:r.time,source:'hydrant'};
 r.stats.lures++;
 if(event)event(r,'hydrant-clang',{id:b.id,x:b.x,y:b.y,byBall});
 return true;
}

export function ruptureHydrant(r,b,event){
 if(!b||b.final||!r.pump||r.basins[b.id]?.state==='spent')return false;
 const s=r.basins[b.id];
 s.state='spent';s.age=0;s.level=Math.max(.35,s.level||0);
 r.stage=stageOf(r);
 r.stats.floods++;
 if(r.stage>=2){
  r.basins.swale.state='full';
  r.basins.swale.level=Math.max(.75,r.basins.swale.level||0);
  r.stats.floods++;
 }else if(r.stage===1&&r.basins.swale.state==='dry'){
  r.basins.swale.state='filling';
 }
 r.saveSerial++;
 if(event)event(r,'hydrant-burst',{id:b.id,stage:r.stage,x:b.x,y:b.y});
 return true;
}

/** Compatibility helper for deterministic fixtures setting up flooded state. */
export function openValve(r,b){
 if(!b)return;
 if(b.final){r.basins.swale.state='full';r.basins.swale.level=1;r.water=1;return;}
 ruptureHydrant(r,b,null);
}

export function advanceValveCrank(r,basinId,holding,justPressed,dt,event){
 r.valveCranking=null;
 if(!justPressed||!basinId)return null;
 const b=basinById(basinId),v=b?valveState(r,b):null;
 if(!b||!v)return null;
 if(!v.ok)return {blocked:v.note};
 ringHydrant(r,b,event,false);
 return {clanged:b};
}

export function advanceBasins(r,dt,event){
 const fillSeconds=r.route==='drain'?T.fill/1.22:T.fill,stage=stageOf(r);
 for(const b of FAIRWAY_HYDRANTS){
  const s=r.basins[b.id];
  if(s.state==='spent'){
   s.age+=dt;
   s.level=clamp(s.level+dt/fillSeconds);
  }else{
   s.level=0;
  }
 }
 const sw=r.basins.swale;
 if(r.won||stage>=2){
  const wasFull=sw.state==='full'&&sw.level>=1;
  sw.level=r.won?1:clamp(sw.level+dt/fillSeconds);
  sw.state='full';
  if(!wasFull&&sw.level>=1&&event)event(r,'basin-full',{id:'swale'});
 }else if(stage===1){
  sw.state='filling';
  sw.level=Math.min(.5,sw.level+dt/(fillSeconds*1.4));
 }else if(sw.state!=='full'){
  sw.state='dry';sw.level=0;
 }
 r.water=sw.level;
 r.gauge=r.won?1:Math.max(stage/2,sw.level);
}

export function holdRemaining(r,b){
 const s=r.basins[b.id];
 return s&&(s.state==='full'||s.state==='spent')?99:0;
}

/** True 2D spatial overlap under the machine's chassis on any heading/angle. */
export function basinUnder(r){
 const j=r.rig;
 for(const b of BASINS){
  const s=r.basins[b.id];
  const pad=b.final?1.35:1.1;
  if(Math.abs(j.x-b.x)<b.w/2-pad&&Math.abs(j.y-b.y)<b.d/2-pad)return {basin:b,level:s.level,state:s.state};
 }
 return null;
}

export const valveActions=r=>VALVES.filter(v=>{
 const b=basinById(v.basin);
 return b&&(!b.final||!swaleArmed(r))&&r.basins[b.id]?.state!=='spent';
}).map(v=>{const b=basinById(v.basin);return {...v,label:valveState(r,b).label};});

// Floodlights. While they are down he sees only what is close.
export function createBlackout(){return {until:0,ready:0,from:0};}
export function throwBreaker(r,sourceBreaker=BREAKER){
 const dur=r.route==='garage'?BLACKOUT.seconds+4.5:BLACKOUT.seconds,cd=r.route==='garage'?BLACKOUT.cooldown*.75:BLACKOUT.cooldown;
 r.blackout={from:r.time,until:r.time+dur,ready:r.time+cd};
 r.lastNoise={x:sourceBreaker.x,y:sourceBreaker.y,time:r.time,source:'breaker'};
}
export const breakerReady=r=>r.time>=(r.blackout?.ready||0);
export const blackedOut=r=>!!r.blackout&&r.blackout.until>0&&r.time<r.blackout.until;
/** 0 with the banks lit, 1 with them down; eased at both ends. */
export function lightsDown(r){
 const b=r.blackout;if(!b||!b.until||r.time<b.from)return 0;
 const left=b.until-r.time;if(left<=-BLACKOUT.restore)return 0;
 return clamp((r.time-b.from)/BLACKOUT.fade)*(left>=0?1:1+left/BLACKOUT.restore);
}
