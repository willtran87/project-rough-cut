// Whole-map pursuit probe: where and why does Joe stop making progress?
// A still player is placed across the walkable course; Joe starts elsewhere
// with the player's position as fresh footstep evidence. Each run records
// whether he arrives, how long he spent "walking" without moving, and the
// cause of every stall (body collision, scythe clearance, blocked turn,
// unreachable route, repeated replans).
import fs from 'node:fs';
import {createRun,step} from '../web/under-green-sim.js';
import {navigationPoints,distance,WATERS,inWater,solid} from '../web/under-green-course.js';
import {settleWeapon,weaponClear} from '../web/under-green-clearance.js';
import {prepareJoeNavigation} from '../web/under-green-navigation.js';

const args=new Map(process.argv.slice(2).map(a=>a.replace(/^--/,'').split('=')));
const SECONDS=Number(args.get('seconds')||40),SPACING=Number(args.get('spacing')||4),JOE_SPACING=Number(args.get('joe')||9),label=args.get('label')||'probe';
const out='output/under-green/joe-stalls';fs.mkdirSync(out,{recursive:true});
prepareJoeNavigation();
const dry=(p,pad)=>!WATERS.some(w=>inWater(p,w,pad));
const grid=s=>navigationPoints(.3).filter(p=>p.x%s===0&&p.y%s===0);
const players=grid(SPACING).filter(p=>dry(p,.6)&&!solid(p,.35));
const joes=navigationPoints(.8).filter(p=>(p.x%JOE_SPACING===0)&&(p.y%JOE_SPACING===0)&&dry(p,1));
const rows=[],hot=new Map();
const t0=Date.now();
for(const j of joes)for(const p of players){
 const gap=distance(j,p);if(gap<6||gap>45)continue;
 const r=createRun(2);r.mode='playing';r.time=50;r.elapsed=60;
 Object.assign(r.player,p,{grace:0,yaw:0});
 Object.assign(r.joe,j,{phase:'walk',yaw:Math.atan2(p.x-j.x,p.y-j.y),last:{x:p.x,y:p.y},evidence:'footsteps',evidenceAt:r.time});
 settleWeapon(r,1/60);if(!weaponClear(r.joe,r.gate))continue;
 let stillWalk=0,maxStillWalk=0,window=[],worstWindow=0,stallAt=null,replans=0,lastRoute=null,firstSeen=null;
 const causes={};
 const frames=Math.round(SECONDS*60);let i=0;
 for(;i<frames&&r.mode==='playing';i++){
  const before={x:r.joe.x,y:r.joe.y,yaw:r.joe.yaw,phase:r.joe.phase,route:r.joe.route};
  step(r,{});
  if(r.joe.route!==before.route&&r.joe.route?.length)replans++;
  if(r.joe.seen&&firstSeen===null)firstSeen=i/60;
  const moved=distance(before,r.joe),turned=Math.abs(before.yaw-r.joe.yaw);
  const walking=['walk','turn'].includes(r.joe.phase);
  if(walking&&moved<1e-5&&turned<1e-6){stillWalk++;if(stillWalk>maxStillWalk){maxStillWalk=stillWalk;stallAt={x:r.joe.x,y:r.joe.y,phase:r.joe.phase,yaw:r.joe.yaw,route:r.joe.route?.slice(0,3),seen:r.joe.seen};}}
  else stillWalk=0;
  window.push({x:r.joe.x,y:r.joe.y,phase:r.joe.phase});if(window.length>180)window.shift();
  if(window.length===180){
   const a=window[0],b=window.at(-1);
   const productive=window.filter(w=>['walk','turn'].includes(w.phase)).length>150;
   if(productive&&distance(a,b)<.6){worstWindow++;const k=`${Math.round(b.x)},${Math.round(b.y)}`;hot.set(k,(hot.get(k)||0)+1);causes.slowLoop=(causes.slowLoop||0)+1;}
  }
 }
 const caught=r.mode==='caught';
 const row={joe:{x:j.x,y:j.y},player:{x:p.x,y:p.y},gap:Math.round(gap*10)/10,caught,seconds:Math.round(i/60*10)/10,maxStillWalk:Math.round(maxStillWalk/60*100)/100,loopFrames:worstWindow,replans,phase:r.joe.phase,end:{x:Math.round(r.joe.x*10)/10,y:Math.round(r.joe.y*10)/10},stallAt,firstSeen};
 rows.push(row);
}
const failed=rows.filter(r=>!r.caught),stuck=rows.filter(r=>r.maxStillWalk>1||r.loopFrames>60);
const endPhases={};for(const f of failed)endPhases[f.phase]=(endPhases[f.phase]||0)+1;
const hotspots=[...hot.entries()].sort((a,b)=>b[1]-a[1]).slice(0,25);
const caughtTimes=rows.filter(r=>r.caught).map(r=>r.seconds).sort((a,b)=>a-b);
const summary={label,cases:rows.length,caught:rows.length-failed.length,failed:failed.length,stuck:stuck.length,medianCatch:caughtTimes[Math.floor(caughtTimes.length/2)],p90Catch:caughtTimes[Math.floor(caughtTimes.length*.9)],endPhases,hotspots,ms:Date.now()-t0};
fs.writeFileSync(`${out}/${label}.json`,JSON.stringify({summary,rows},null,1));
console.log(JSON.stringify(summary,null,1));
