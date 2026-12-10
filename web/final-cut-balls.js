import {clamp,distance,wrap,WALLS,FIXTURES,BREAKABLES,REFUGES,ROAD_FENCE,BOUNDS,inPlayableBounds,BELL,TELEMETRY_STAKES,BREAKERS,LANES,isCut,solid,lineClear} from './final-cut-course.js';
import {groundHeight,ACCESS_FENCE,ACCESS_GATE} from './final-cut-arrival-layout.js';
import {refugeRoofEnvelopes} from './final-cut-architecture-layout.js';
import {rigHit} from './final-cut-rig.js?v=20261210-experience-gaps';
import {ballsLive,finisherActive,strikeJoe} from './final-cut-ending.js';
import {swaleArmed,FAIRWAY_HYDRANTS,ringHydrant,basinById,breakerReady,throwBreaker} from './final-cut-basins.js';
import {queueJoeLine} from './final-cut-drama.js';

export const BALL_CAPACITY=3,MAX_WORLD_BALLS=12,CHARGE_SECONDS=1.2;
export const freshAim=()=>({active:false,held:0,power:0,plan:null});
const radius=.055;
const roofObstacles=refugeRoofEnvelopes(REFUGES);
const BELL_TARGET={id:'bell-target',x:BELL.x,y:BELL.y,w:.86,d:.86,bottom:1.52,h:2.34};
const HYDRANT_TARGETS=FAIRWAY_HYDRANTS.map(h=>({id:'hydrant-'+h.id,basin:h.id,x:h.x,y:h.y,w:.82,d:.82,bottom:.15,h:2.1}));
const STAKE_TARGETS=TELEMETRY_STAKES.map(s=>({id:s.id,lane:s.lane,x:s.x,y:s.y,w:.68,d:.68,bottom:0,h:1.22}));
const BREAKER_TARGETS=BREAKERS.map(b=>({id:b.id,breaker:b,x:b.x,y:b.y,w:.62,d:.72,bottom:.65,h:1.62}));
const STATIC_CHIP_OBSTACLES=[...WALLS,...FIXTURES.filter(f=>!f.id?.startsWith('valve-')&&!f.id?.startsWith('breaker')||f.id==='valve-swale'),...ROAD_FENCE,...ACCESS_FENCE,...roofObstacles];
const gateObstacle={...ACCESS_GATE};
// The visible preview and moving ball sample this same piecewise trajectory.
export function flightPoint(plan,t){
 t=clamp(t,0,1);
 if(Array.isArray(plan.samples)&&plan.samples.length>1){
  const f=t*(plan.samples.length-1),i=Math.min(plan.samples.length-2,Math.floor(f)),u=f-i,a=plan.samples[i],b=plan.samples[i+1];
  return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u};
 }
 return {x:plan.from.x+(plan.end.x-plan.from.x)*t,y:plan.from.y+(plan.end.y-plan.from.y)*t,z:plan.from.z+(plan.end.z-plan.from.z)*t+4*plan.loft*t*(1-t)};
}
function hitBox(a,b,box){
 let lo=0,hi=1;
 for(const [axis,min,max]of [['x',box.x-box.w/2-radius,box.x+box.w/2+radius],['y',box.y-box.d/2-radius,box.y+box.d/2+radius],['z',(box.bottom||0)-radius,box.h+radius]]){
  const d=b[axis]-a[axis];if(Math.abs(d)<1e-9){if(a[axis]<min||a[axis]>max)return null;continue;}
  let t0=(min-a[axis])/d,t1=(max-a[axis])/d;if(t0>t1)[t0,t1]=[t1,t0];lo=Math.max(lo,t0);hi=Math.min(hi,t1);if(lo>hi)return null;
 }
 if(box.roofSlope)for(const side of [-1,1]){
  const slope=side*box.roofSlope,limit=box.roofPeak+radius*Math.hypot(1,slope);
  const from=a.z+slope*(a.x-box.x)-limit,to=b.z+slope*(b.x-box.x)-limit;
  if(from>0&&to>0)return null;
  if(from<=0&&to<=0)continue;
  const t=from/(from-to);if(from>0)lo=Math.max(lo,t);else hi=Math.min(hi,t);
  if(lo>hi)return null;
 }
 return lo;
}
function hitSurfaceAxis(hitPt,box){
 if(box.roofSlope&&hitPt.z>(box.bottom||0)+.2&&Math.abs(hitPt.z-(box.roofPeak-box.roofSlope*Math.abs(hitPt.x-box.x)))<.15)return 'z';
 const dx=Math.abs(Math.abs(hitPt.x-box.x)-(box.w/2+radius)),dy=Math.abs(Math.abs(hitPt.y-box.y)-(box.d/2+radius)),dz=Math.abs(hitPt.z-(box.h+radius));
 if(dz<Math.min(dx,dy))return 'z';
 return dx<dy?'x':'y';
}
const ricochetSurface=box=>box&&(WALLS.includes(box)||box.id==='fork-sign'||box.id==='review-board');
export function planChip(r,power=0){
 const p=r.player,yaw=p.yaw+p.rearAngle,range=(6+18*clamp(power,0,1))*clamp((1-Math.min(.15,p.pitch)*.65)*.15/Math.max(.15,p.pitch),.08,1.3),from={x:p.x,y:p.y,z:groundHeight(p)+.12};
 const end={x:p.x+Math.sin(yaw)*range,y:p.y+Math.cos(yaw)*range};end.z=groundHeight(end)+radius;
 const rigLive=!r.won&&!['waiting','disabled','bogged'].includes(r.rig.phase);
 const rigDist=rigLive?Math.hypot(end.x-r.rig.x,end.y-r.rig.y):99;
 const baseLoft=clamp(1.2+power*1.5-p.pitch*.7+(rigDist<2.2?.45:0),.5,3.4);
 const baseParabolic=(t)=>({x:from.x+(end.x-from.x)*t,y:from.y+(end.y-from.y)*t,z:from.z+(end.z-from.z)*t+4*baseLoft*t*(1-t)});
 const plan={from,end,loft:baseLoft,duration:.6+.5*power,blocked:false,bellHit:false,hydrantHit:null,cabAim:false,stakeHit:null,breakerHit:null,ricochet:false,rolled:false,reason:'',points:[from]};
 gateObstacle.x=ACCESS_GATE.x-4*r.arrival.gate;
 const obstacles=[...STATIC_CHIP_OBSTACLES,gateObstacle,...BREAKABLES.filter(b=>!r.broken.includes(b.id))];
 let previous=from;
 for(let k=1;k<=48;k++){
  const point=baseParabolic(k/48);
  if(rigLive&&point.z>1.55&&point.z<4.0&&Math.hypot(point.x-r.rig.x,point.y-r.rig.y)<1.85)plan.cabAim=true;
  // Check skill-shot bell strike, pressurized hydrant strike, stake ping, and breaker snipe!
  const bellT=hitBox(previous,point,BELL_TARGET);
  if(bellT!==null&&Math.hypot(point.x-from.x,point.y-from.y)>2.5){
   const hitPt={x:previous.x+(point.x-previous.x)*bellT,y:previous.y+(point.y-previous.y)*bellT,z:previous.z+(point.z-previous.z)*bellT};
   plan.points.push(hitPt);
   const dropEnd={x:BELL.x+(from.x-BELL.x)*.08,y:BELL.y+(from.y-BELL.y)*.08};dropEnd.z=groundHeight(dropEnd)+radius;
   for(let s=1;s<=6;s++){const u=s/6;plan.points.push({x:hitPt.x+(dropEnd.x-hitPt.x)*u,y:hitPt.y+(dropEnd.y-hitPt.y)*u,z:hitPt.z+(dropEnd.z-hitPt.z)*(u*u)});}
   plan.bellHit=true;plan.end=dropEnd;plan.samples=plan.points;plan.target=dropEnd;return plan;
  }
  if(r.pump)for(const hyd of HYDRANT_TARGETS){
   if(r.basins?.[hyd.basin]?.state==='spent')continue;
   const ht=hitBox(previous,point,hyd);
   if(ht!==null&&Math.hypot(point.x-from.x,point.y-from.y)>2.2){
    const hitPt={x:previous.x+(point.x-previous.x)*ht,y:previous.y+(point.y-previous.y)*ht,z:previous.z+(point.z-previous.z)*ht};
    plan.points.push(hitPt);
    const dropEnd={x:hyd.x+(from.x-hyd.x)*.12,y:hyd.y+(from.y-hyd.y)*.12};dropEnd.z=groundHeight(dropEnd)+radius;
    for(let s=1;s<=5;s++){const u=s/5;plan.points.push({x:hitPt.x+(dropEnd.x-hitPt.x)*u,y:hitPt.y+(dropEnd.y-hitPt.y)*u,z:hitPt.z+(dropEnd.z-hitPt.z)*(u*u)});}
    plan.hydrantHit=hyd.basin;plan.end=dropEnd;plan.samples=plan.points;plan.target=dropEnd;return plan;
   }
  }
  for(const stake of STAKE_TARGETS){
   if((r.telemetryCooldown?.[stake.lane]||0)>r.time)continue;
   const st=hitBox(previous,point,stake);
   if(st!==null&&Math.hypot(point.x-from.x,point.y-from.y)>2.5){
    const hitPt={x:previous.x+(point.x-previous.x)*st,y:previous.y+(point.y-previous.y)*st,z:previous.z+(point.z-previous.z)*st};
    plan.points.push(hitPt);
    const dropEnd={x:stake.x+(from.x-stake.x)*.08,y:stake.y+(from.y-stake.y)*.08};dropEnd.z=groundHeight(dropEnd)+radius;
    for(let s=1;s<=5;s++){const u=s/5;plan.points.push({x:hitPt.x+(dropEnd.x-hitPt.x)*u,y:hitPt.y+(dropEnd.y-hitPt.y)*u,z:hitPt.z+(dropEnd.z-hitPt.z)*(u*u)});}
    plan.stakeHit=stake.lane;plan.end=dropEnd;plan.samples=plan.points;plan.target=dropEnd;return plan;
   }
  }
  if(r.arrival?.open&&breakerReady(r))for(const brk of BREAKER_TARGETS){
   const bt=hitBox(previous,point,brk);
   if(bt!==null&&Math.hypot(point.x-from.x,point.y-from.y)>2.5){
    const hitPt={x:previous.x+(point.x-previous.x)*bt,y:previous.y+(point.y-previous.y)*bt,z:previous.z+(point.z-previous.z)*bt};
    plan.points.push(hitPt);
    const dropEnd={x:brk.x+(from.x-brk.x)*.1,y:brk.y+(from.y-brk.y)*.1};dropEnd.z=groundHeight(dropEnd)+radius;
    for(let s=1;s<=5;s++){const u=s/5;plan.points.push({x:hitPt.x+(dropEnd.x-hitPt.x)*u,y:hitPt.y+(dropEnd.y-hitPt.y)*u,z:hitPt.z+(dropEnd.z-hitPt.z)*(u*u)});}
    plan.breakerHit=brk.id;plan.end=dropEnd;plan.samples=plan.points;plan.target=dropEnd;return plan;
   }
  }
  let first=1,hitObstacle=null;
  for(const box of obstacles){const t=hitBox(previous,point,box);if(t!==null&&t<=first){first=t;hitObstacle=box;plan.obstacle=box.id||'fence';}}
  if(hitObstacle){
   const hitPt={x:previous.x+(point.x-previous.x)*first,y:previous.y+(point.y-previous.y)*first,z:previous.z+(point.z-previous.z)*first};
   const distFromPlayer=Math.hypot(hitPt.x-from.x,hitPt.y-from.y),hitAxis=hitSurfaceAxis(hitPt,hitObstacle);
   // Far bank-shots (>4.8m) off stone walls or yardage boards ricochet cleanly;
   // close interior shots stay held so you never bounce a ball into yourself.
   if(distFromPlayer>4.8&&hitAxis!=='z'&&ricochetSurface(hitObstacle)){
    const rem=1-(k-1+first)/48,vx=(end.x-from.x)*rem*.48*(hitAxis==='x'?-1:1),vy=(end.y-from.y)*rem*.48*(hitAxis==='y'?-1:1);
    const bounceEnd={x:clamp(hitPt.x+vx,BOUNDS.left+.6,BOUNDS.right-.6),y:clamp(hitPt.y+vy,BOUNDS.start+.6,93)};bounceEnd.z=groundHeight(bounceEnd)+radius;
    if(!solid(bounceEnd,.2,r.won,r.broken,r.ending.gate,r.arrival.gate)){
     plan.points.push(hitPt);
     const steps=Math.max(6,Math.round(rem*20));
     let prevB=hitPt,clearBounce=true;
     const bouncePts=[];
     for(let s=1;s<=steps;s++){
      const u=s/steps,bp={x:hitPt.x+(bounceEnd.x-hitPt.x)*u,y:hitPt.y+(bounceEnd.y-hitPt.y)*u,z:hitPt.z+(bounceEnd.z-hitPt.z)*u+Math.sin(u*Math.PI)*.28*rem};
      if(obstacles.some(box=>box!==hitObstacle&&hitBox(prevB,bp,box)!==null)){clearBounce=false;break;}
      bouncePts.push(bp);prevB=bp;
     }
     if(clearBounce){
      plan.points.push(...bouncePts);plan.ricochet=true;plan.ricochetAt=hitPt;plan.end=bounceEnd;plan.duration+=.18;plan.samples=plan.points;plan.target=bounceEnd;return plan;
     }
    }
   }
   plan.points.push(hitPt);plan.blocked=true;plan.reason='Blocked — lower the arc or aim through an opening';break;
  }
  if(!inPlayableBounds(point,.3)||point.y>93.5){plan.points.push(point);plan.blocked=true;plan.reason='Outside the playable course';break;}
  if(k<48&&point.z<groundHeight(point)+radius){plan.points.push(point);plan.blocked=true;plan.reason='Raised ground blocks the shot';break;}
  plan.points.push(point);previous=point;
 }
 // Charged shots (>=38% power) landing on freshly mown championship strips roll out cleanly!
 if(!plan.blocked&&power>=.38&&r.shiftMode!=='dew'&&isCut(r,plan.end)&&!(r.water>.25&&Math.abs(plan.end.x-8)<6&&Math.abs(plan.end.y-74)<6)){
  const rollMax=(3.5+5.5*clamp(power,0,1)),dx=Math.sin(yaw),dy=Math.cos(yaw);
  let rolledDist=0;const rollPts=[];
  for(let d=.6;d<=rollMax;d+=.6){
   const rp={x:end.x+dx*d,y:end.y+dy*d};
   if(!inPlayableBounds(rp,.5)||rp.y>93||solid(rp,.18,r.won,r.broken,r.ending.gate,r.arrival.gate)||!isCut(r,rp))break;
   rp.z=groundHeight(rp)+radius;rollPts.push(rp);rolledDist=d;
  }
  if(rolledDist>=1.2){
   plan.points.push(...rollPts);plan.end=rollPts.at(-1);plan.rolled=true;plan.duration+=.22;plan.samples=plan.points;
  }
 }
 plan.target=plan.points.at(-1);return plan;
}
export function restoreBallState(saved){
 const ballCount=Number.isFinite(saved.ballCount)?clamp(Math.floor(saved.ballCount),0,BALL_CAPACITY):BALL_CAPACITY;
 const balls=Array.isArray(saved.groundBalls)?saved.groundBalls.filter(b=>b&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&inPlayableBounds(b,.01)&&b.y<94).slice(-MAX_WORLD_BALLS).map((b,i)=>({id:i+1,x:b.x,y:b.y,z:groundHeight(b)+radius,age:0,landed:true,plan:null})):[];
 const flight=saved.ballFlight,point=p=>p&&['x','y','z'].every(k=>Number.isFinite(p[k]))&&inPlayableBounds(p,.01)&&p.y<94&&p.z>=0&&p.z<=5;
 if(flight&&point(flight.from)&&point(flight.end)&&Number.isFinite(flight.loft)&&flight.loft>=.5&&flight.loft<=3.4&&Number.isFinite(flight.duration)&&flight.duration>=.6&&flight.duration<=1.1&&Number.isFinite(flight.age)&&flight.age>=0&&flight.age<flight.duration){
  if(balls.length>=MAX_WORLD_BALLS)balls.shift();const plan={from:{...flight.from},end:{...flight.end},loft:flight.loft,duration:flight.duration};balls.push({id:MAX_WORLD_BALLS+1,...plan.end,age:flight.age,landed:false,plan});
 }
 return {ballCount,balls,ballSerial:Math.max(0,...balls.map(b=>b.id)),ballAim:freshAim()};
}
export function ballSnapshot(r){const b=r.balls.find(b=>!b.landed);return {ballCount:r.ballCount,groundBalls:r.balls.filter(b=>b.landed).map(b=>({x:b.x,y:b.y})),ballFlight:b?{from:{...b.plan.from},end:{...b.plan.end},loft:b.plan.loft,duration:b.plan.duration,age:b.age}:null};}
export function ballAction(r){
 if(r.ballCount>=BALL_CAPACITY)return null;
 const p=r.player,view=p.yaw+p.rearAngle;
 const b=r.balls.find(b=>b.landed&&distance(p,b)<1.7&&Math.abs(groundHeight(p)-b.z)<.75&&Math.abs(wrap(Math.atan2(b.x-p.x,b.y-p.y)-view))<1.05&&lineClear(p,b,.4));
 return b?{id:'recover-ball',ballId:b.id,x:b.x,y:b.y,label:'Recover golf ball'}:null;
}
export function advanceBalls(r,i,dt,event,say){
 let aim=r.ballAim;
 if(i.chipStart&&ballsLive(r)){
  if(!r.ballCount)say(r,'No balls carried. Recover a ball or refill at a shelter basket.',3);
  else if(r.balls.some(b=>!b.landed))say(r,'Wait for the ball to land.',2);
  else {r.ballAim=aim=freshAim();aim.active=true;}
 }
 if(aim.active){
  if(!ballsLive(r)||i.cancelChip){r.ballAim=freshAim();}
  else{
   if(i.chipHeld)aim.held=Math.min(CHARGE_SECONDS,aim.held+dt);
   aim.power=aim.held/CHARGE_SECONDS;
   const p=r.player,key=[p.x,p.y,p.yaw,p.pitch,p.rearAngle,aim.power,r.arrival.gate,r.cutRevision||0,r.pump?1:0,r.stage||0,r.broken.join(',')].join('|');
   if(key!==aim.planKey){aim.plan=planChip(r,aim.power);aim.planKey=key;}
   if(i.chipRelease){
    if(aim.plan.blocked)say(r,'Shot held. '+aim.plan.reason+'.',3);
    else{
     r.ballCount--;r.stats.balls++;r.saveSerial++;const plan=aim.plan;
     if(r.balls.length>=MAX_WORLD_BALLS)r.balls.shift();
     r.balls.push({id:++r.ballSerial,x:plan.end.x,y:plan.end.y,z:plan.end.z,age:0,landed:false,plan});event(r,'chip',{x:plan.from.x,y:plan.from.y});
    }r.ballAim=freshAim();
   }
  }
 }
 for(const b of r.balls){
  if(b.landed)continue;b.age+=dt;
  // The finisher: a ball that reaches Joe's body while he stands taunting counts as a hit.
  if(finisherActive(r)){
   const fp=flightPoint(b.plan,b.age/b.plan.duration),joe=r.ending.joe,feet=groundHeight(joe);
   if(fp.z>feet&&fp.z<feet+2.05&&Math.hypot(fp.x-joe.x,fp.y-joe.y)<.6){
    const relH=clamp(fp.z-feet,.2,2.0);
    const lat=(fp.x-joe.x)*Math.cos(joe.yaw)-(fp.y-joe.y)*Math.sin(joe.yaw);
    const side=Math.abs(lat)>.06?Math.sign(lat):((r.ending.hits%2)?1:-1);
    const zone=relH>1.52?'head':relH>1.05?'chest':'gut';
    const bdx=b.plan.from.x-joe.x,bdy=b.plan.from.y-joe.y,bd=Math.max(.01,Math.hypot(bdx,bdy));
    b.landed=true;b.x=joe.x+bdx/bd*.34+Math.cos(joe.yaw)*side*.08;b.y=joe.y+bdy/bd*.34-Math.sin(joe.yaw)*side*.08;b.z=groundHeight(b)+radius;
    strikeJoe(r,{side,height:relH,zone});continue;
   }
  }
  // Mid-flight direct hit on Joe's active mower cab/canopy rattles him, clears his floodlight memory, and staggers lock-on!
  if(!r.won&&!b.hitRig&&!['waiting','disabled','bogged'].includes(r.rig.phase)){
   const fp=flightPoint(b.plan,b.age/b.plan.duration);
   if(fp.z>1.55&&fp.z<4.0&&Math.hypot(fp.x-r.rig.x,fp.y-r.rig.y)<1.85){
    b.hitRig=true;b.landed=true;b.x=fp.x;b.y=fp.y;b.z=groundHeight(fp)+radius;
    r.lastSight=null;r.rig.rattled=4.5;r.stats.cabHits=(r.stats.cabHits||0)+1;r.saveSerial++;
    const staggered=(r.rig.phase==='announce'||r.rig.phase==='align')&&!r.rig.trapApproach&&!r.rig.attack?.hydrant;
    if(staggered)r.rig.age=Math.max(0,r.rig.age-.85);
    event(r,'cab-rattled',{x:fp.x,y:fp.y,staggered});
    queueJoeLine(r,'cab-hit');
    say(r,staggered?'Clang! Direct cab strike dazzles his spotlight and delays his charge!':'Clang! Direct hit on Joe’s cab — his spotlight dazzles and breaks lock!',4.2);
    continue;
   }
  }
  if(b.age>=b.plan.duration){
   b.landed=true;r.saveSerial++;
   if(b.plan.bellHit&&!r.won){
    r.lure={x:BELL.x,y:74,source:'groundskeeping bell',time:r.time,trap:swaleArmed(r)};r.bellCooldown=3;r.stats.lures++;r.stats.bellShots=(r.stats.bellShots||0)+1;
    event(r,'bell',{x:BELL.x,y:BELL.y,byBall:true});event(r,'bell-shot',{x:BELL.x,y:BELL.y});
    say(r,swaleArmed(r)?'Pin high! The ball rings the groundskeeping bell across the flooded swale!':'Clean strike on the groundskeeping bell! Joe answers the call, though the swale is dry.',5);
    continue;
   }
   if(b.plan.hydrantHit&&!r.won){
    const hyd=basinById(b.plan.hydrantHit);
    if(ringHydrant(r,hyd,event,true)){
     // A hydrant strike sounds like the bell but is not a bell shot: only the
     // Grounds Bell counts toward Pin high.
     event(r,'bell-shot',{x:hyd.x,y:hyd.y});
     say(r,`Clang! Clean strike on the ${hyd.shortName} bell — Joe’s next charge locks onto that riser!`,5);
     continue;
    }
   }
   if(b.plan.stakeHit!==null&&b.plan.stakeHit!==undefined&&!r.won){
    const lane=b.plan.stakeHit,stake=TELEMETRY_STAKES[lane];
    (r.telemetryCooldown??=[0,0,0])[lane]=r.time+25;
    r.lure={x:stake.x,y:LANES[lane],source:'golf ball',time:r.time,trap:false};r.stats.lures++;
    event(r,'telemetry-ping',{lane,x:stake.x,y:stake.y});
    say(r,'Strike! The turf-telemetry stake pings a false moisture alert on that strip.',4);
    continue;
   }
   if(b.plan.breakerHit&&!r.won&&breakerReady(r)){
    const brk=BREAKERS.find(x=>x.id===b.plan.breakerHit)||BREAKERS[0];
    throwBreaker(r,brk);r.stats.lures++;
    event(r,'blackout',{id:brk.id,x:brk.x,y:brk.y,byBall:true});
    say(r,'Crack! Clean shot trips the floodlight breaker — the stadium plunges into dark!',5);
    continue;
   }
   const baseReach=b.plan.ricochet?82:65,reach=lineClear(b,r.rig,.5)?baseReach:b.plan.ricochet?38:24,heard=!r.won&&distance(b,r.rig)<reach;
   if(heard)r.lure={x:b.x,y:b.y,time:r.time,source:'golf ball',trap:false};
   if(b.plan.ricochet)event(r,'ball-ricochet',{x:b.plan.ricochetAt.x,y:b.plan.ricochetAt.y});
   event(r,'ball-land',{x:b.x,y:b.y,heard});
   if(!r.won)say(r,heard?(b.plan.ricochet?'Bank shot! The sharp stone crack carries across the grounds.':b.plan.rolled?'Clean roll down the mown strip. Joe heard it.':'Ball landed. Joe can choose that strip after his current pass.'):'Ball landed beyond Joe’s hearing. You can recover it.',3);
  }
 }
}
