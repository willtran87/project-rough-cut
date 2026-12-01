import {COURSE,blocked,lineClear,distance,clamp,angleDelta,surfaceAt} from './back-nine-course.js';
import {constrainFeatureMotion,hullOverlap,vehicleOverlap,constrainVehicleMotion} from './vehicle-contact.js';
import {scaledImpactDamage} from './ram-damage.js';
import {updateRunnerLook} from './runner-look.js';
import {ejectionPathClear} from './chase-ejection-clearance.js';
import {insideGarage} from './chase-garage.js';
import {EXIT_CLEARANCE} from './chase-tactics.js';
import {featurePose} from './course-destruction-state.js';

export const CART_MAX_HEALTH=100,BOARD_CART_RADIUS=3.4,SWAP_CART_RADIUS=5.1,EXIT_CART_SECONDS=.55,BOARD_CART_SECONDS=.28,EXIT_CART_MAX_SPEED=3.5;
export const chaseActor=run=>run.foot||run.cart;
export function repairCart(run,amount){
 if(run.cart.health<=0||(run.foot&&distance(run.cart,chaseActor(run))>=10))return false;
 const before=run.cart.health;run.cart.health=Math.min(CART_MAX_HEALTH,before+amount);return run.cart.health>before;
}
export const impactDamage=scaledImpactDamage;

export function stationTakesUse(run){
 if(!run||run.mode!=='driving'||run.death)return false;
 const c=chaseActor(run),x=run.exitRelease,fx=run.courseFX,t=run.tactics,v=run.service,s=run.story;
 if(x&&run.checkpoint===2&&!x.released&&x.near)return true;
 if(!run.foot&&insideGarage(c,false))return true;
 if(run.foot&&run.checkpoint===2&&(!x||x.open>=EXIT_CLEARANCE)&&insideGarage(c,true))return true;
 if(fx&&fx.gateNear>=0){const g=fx.breaks[fx.gateNear];if(g&&g.age<0&&g.open<1&&!g.unlatched)return true;}
 if(t&&t.near>=0)return true;
 if(v&&(v.active>=0||v.near>=0))return true;
 if(s&&s.near>=0)return true;
 return false;
}

const EXIT_ANGLES=[-Math.PI/2,Math.PI/2,-Math.PI*3/8,Math.PI*3/8,-Math.PI*5/8,Math.PI*5/8,-Math.PI/4,Math.PI/4,-Math.PI*3/4,Math.PI*3/4,Math.PI];
export function exitCart(run){
 if(run.foot||run.mode!=='driving'||run.death||run.cart.health<=0||(run.vehicleCooldown||0)>0)return false;
 const c=run.cart,j=run.joe,seat={x:c.x-.36*Math.cos(c.yaw)-.2*Math.sin(c.yaw),y:c.y+.36*Math.sin(c.yaw)-.2*Math.cos(c.yaw)};
 const candidates=[];
 for(const radius of [1.85,2.35,2.95])for(const offset of EXIT_ANGLES){
  const yaw=c.yaw+offset,p={x:c.x+Math.sin(yaw)*radius,y:c.y+Math.cos(yaw)*radius,yaw:c.yaw,onFoot:true};
  if(!ejectionPathClear(c,p,.32,run)||!ejectionPathClear(seat,p,.32,run)||vehicleOverlap(p,j))continue;
  const probe={...p,speed:0};if(constrainVehicleMotion(probe,p,c,'foot','cart'))continue;
  const side=(p.x-c.x)*Math.cos(c.yaw)-(p.y-c.y)*Math.sin(c.yaw);
  candidates.push({p,score:Math.min(distance(p,j),16)*.25-radius*.65+Math.abs(Math.sin(offset))*1.1+(side<0?.35:0)});
 }
 if(!candidates.length){run.message='No room to step out here · pull clear first.';run.messageTime=2.2;return false;}
 candidates.sort((a,b)=>b.score-a.score);
 if(run.wreck){run.wreck.vx=Math.sin(c.yaw)*c.speed*.65;run.wreck.vy=Math.cos(c.yaw)*c.speed*.65;run.wreck.spin=0;}
 c.speed=0;c.steer=0;
 run.foot={...candidates[0].p,viewYaw:c.yaw,moveYaw:c.yaw,speed:0,driveSpeed:0,steer:0,surface:c.surface,invulnerable:c.invulnerable||0,voluntary:true};
 run.cartHold=0;run.boardHold=0;run.finishHold=0;run.vehicleCooldown=.35;run.joe.repath=0;
 run.message='On foot · return to the cart and hold Use to board.';run.messageTime=3.2;
 run.events.push({type:'leave-cart',time:run.time});return true;
}

function canBoardOwnCart(run){
 const p=run?.foot,c=run?.cart;
 if(!p||!c||run.mode!=='driving'||run.death||c.health<=0||(p.ejection&&run.time-p.ejection.at<.86))return false;
 if(distance(p,c)>BOARD_CART_RADIUS)return false;
 const mid={x:(p.x+c.x)/2,y:(p.y+c.y)/2,yaw:c.yaw,onFoot:true};
 return ejectionPathClear(p,c,.28,run)&&ejectionPathClear(p,mid,.28,run)&&!vehicleOverlap(c,run.joe);
}

export function swapCartCandidate(run){
 if(!run||run.mode!=='driving'||run.death||!run.destruction?.features)return null;
 const p=run.foot,actor=p||run.cart;
 if(p?.ejection&&run.time-p.ejection.at<.86)return null;
 const reach=p?BOARD_CART_RADIUS+.45:SWAP_CART_RADIUS;
 const ownReady=p&&canBoardOwnCart(run);
 let best=null;
 for(const f of COURSE.features){
  if(f.kind!=='parked-cart')continue;
  const state=run.destruction.features[f.id];
  if(!state||state.brokenAt!==null)continue;
  if(f.id==='range-abandoned-cart'&&run.tactics?.active===1)continue;
  const pose=featurePose(run,f),yaw=pose.yaw||0,health=state.health??CART_MAX_HEALTH,hits=state.hits??0;
  if(health<=0)continue;
  if(!p&&health<=run.cart.health+.5)continue;
  const d=distance(actor,pose);if(d>reach)continue;
  if(ownReady&&health<=run.cart.health+.5&&d>=distance(p,run.cart))continue;
  const mid={x:(actor.x+pose.x)/2,y:(actor.y+pose.y)/2,yaw,onFoot:true};
  if(!ejectionPathClear(actor,pose,.28,run,f.id)||!ejectionPathClear(actor,mid,.28,run,f.id)||vehicleOverlap({...pose,yaw},run.joe))continue;
  if(!best||health>best.health+.5||Math.abs(health-best.health)<=.5&&d<best.distance){
   best={feature:f,state,pose:{...pose,yaw},health,hits,distance:d};
  }
 }
 return best;
}

export function swapCart(run,candidate=swapCartCandidate(run)){
 if(!candidate||run.mode!=='driving'||run.death||(run.vehicleCooldown||0)>0)return false;
 if(!run.foot&&Math.abs(run.cart.speed)>EXIT_CART_MAX_SPEED)return false;
 const c=run.cart,j=run.joe,old={x:c.x,y:c.y,yaw:c.yaw||0,health:c.health,hits:c.hits||0,failedAt:c.failedAt};
 const nextCart={x:candidate.pose.x,y:candidate.pose.y,yaw:candidate.pose.yaw||0};
 if(old.health>0){
  let ox=old.x,oy=old.y;
  const overlapHit=hullOverlap(nextCart,'cart',{...candidate.feature,x:ox,y:oy,yaw:old.yaw},'feature');
  if(overlapHit){
   const nx=ox-overlapHit.x*(overlapHit.depth+.08),ny=oy-overlapHit.y*(overlapHit.depth+.08);
   if(!blocked({x:nx,y:ny},.85)){ox=nx;oy=ny;}
  }
  Object.assign(candidate.state,{x:ox,y:oy,yaw:old.yaw,health:old.health,hits:old.hits,brokenAt:null});
 }else{
  Object.assign(candidate.state,{x:old.x,y:old.y,yaw:old.yaw,health:0,hits:old.hits,brokenAt:old.failedAt??Math.max(0,run.time-1),dx:0,dy:1,power:.7});
 }
 if(candidate.feature.id==='range-abandoned-cart'&&run.tactics){
  run.tactics.used|=2;run.tactics.cartTravel=0;if(run.tactics.active===1)run.tactics.active=-1;
 }
 Object.assign(c,{x:nextCart.x,y:nextCart.y,yaw:nextCart.yaw,speed:0,steer:0,health:candidate.health,maxHealth:CART_MAX_HEALTH,hits:candidate.hits,surface:surfaceAt(nextCart,run),invulnerable:Math.max(c.invulnerable||0,run.foot?.invulnerable||0)});
 delete c.failedAt;
 if(run.wreck)Object.assign(run.wreck,{crush:0,hits:0,vx:0,vy:0,spin:0,cooldown:0,lastHit:-99});
 if(j.ram.footCharge>0){j.ram.footCharge=0;j.ram.phase='none';j.ram.armed=false;}
 run.foot=null;run.cartHold=0;run.boardHold=0;run.finishHold=0;run.vehicleCooldown=.35;j.repath=0;
 run.message=`Swapped into fresh cart · ${Math.ceil(candidate.health)}% health!`;run.messageTime=2.8;
 run.events.push({type:'swap-cart',id:candidate.feature.id,health:candidate.health,previousHealth:old.health,time:run.time});
 return true;
}

export function canEnterCart(run){
 return canBoardOwnCart(run)||Boolean(run?.foot&&swapCartCandidate(run));
}

export function enterCart(run,{announceBlocked=false}={}){
 if(!run.foot||run.mode!=='driving'||run.death||(run.vehicleCooldown||0)>0)return false;
 const swap=swapCartCandidate(run);
 if(swap)return swapCart(run,swap);
 if(!canBoardOwnCart(run)){
  if(announceBlocked){
   run.message=run.cart.health<=0?'Your cart is wrecked · reach an intact course cart or keep running.':distance(run.foot,run.cart)>BOARD_CART_RADIUS?'Move closer to the parked cart to board.':'Reach a clear side of the cart to board.';
   run.messageTime=2.2;
  }
  return false;
 }
 const c=run.cart,j=run.joe;
 c.invulnerable=Math.max(c.invulnerable||0,run.foot.invulnerable||0);
 c.speed=0;c.steer=0;
 if(run.wreck){run.wreck.vx=0;run.wreck.vy=0;run.wreck.spin=0;}
 if(j.ram.footCharge>0){j.ram.footCharge=0;j.ram.phase='none';j.ram.armed=false;}
 run.foot=null;run.cartHold=0;run.boardHold=0;run.finishHold=0;run.vehicleCooldown=.35;j.repath=0;
 run.message='Back in the cart · drive clear!';run.messageTime=2.4;
 run.events.push({type:'board-cart',time:run.time});return true;
}

// Joe now pushes through the wreck. Keep the former approach hook for callers,
// but aim at the runner instead of treating the abandoned cart as safe cover.
export function runnerApproach(run,target){
 return target;
}

// Search a small local set of door exits. Reject walls, the wreck and the
// mower; never launch the player through a fence or across the course.
export function leaveBrokenCart(run){
 if(run.foot)return true;
 const c=run.cart,j=run.joe,incomingSpeed=run.impact?.incomingSpeed??Math.abs(c.speed);c.health=0;c.speed=0;c.steer=0;c.failedAt??=run.time;
 const candidates=[],seat={x:c.x-.36*Math.cos(c.yaw)-.2*Math.sin(c.yaw),y:c.y+.36*Math.sin(c.yaw)-.2*Math.cos(c.yaw)};
 for(const radius of [2.05,2.7,3.5])for(let i=0;i<16;i++){
  const yaw=c.yaw+i*Math.PI/8,p={x:c.x+Math.sin(yaw)*radius,y:c.y+Math.cos(yaw)*radius,yaw:c.yaw,onFoot:true};
  if(!ejectionPathClear(c,p,.32,run)||!ejectionPathClear(seat,p,.32,run)||vehicleOverlap(p,j))continue;
  const probe={...p,speed:0};if(constrainVehicleMotion(probe,p,c,'foot','cart'))continue;
  const side=(p.x-c.x)*Math.cos(c.yaw)-(p.y-c.y)*Math.sin(c.yaw);
  // Prefer open side doors and the actual impulse, not an arbitrary launch.
  const h=run.impact,momentum=((p.x-c.x)*(h?.pushX||0)+(p.y-c.y)*(h?.pushY||0))/radius;
  // Prefer a door with room to run in the cart's established direction. A
  // mower ahead otherwise favours landing directly behind the wreck, leaving
  // the first forward input aimed into its rear panel. Keep the old safe
  // candidates when a narrow location genuinely requires turning first.
  const escape={...p,x:p.x+Math.sin(c.yaw)*3.5,y:p.y+Math.cos(c.yaw)*3.5,speed:0};
  const open=lineClear(p,escape,.32)&&!constrainFeatureMotion(escape,p,'foot',run)&&!constrainVehicleMotion(escape,p,c,'foot','cart')&&!constrainVehicleMotion(escape,p,j,'foot','mower');
  candidates.push({p,score:distance(p,j)-radius*.35+Math.abs(side)/radius*.8+momentum*.25+(open?2.2:0)});
 }
 if(!candidates.length)return false; // Try again after Joe's physical backoff.
 candidates.sort((a,b)=>b.score-a.score);
 run.foot={...candidates[0].p,viewYaw:c.yaw,speed:0,steer:0,surface:c.surface,invulnerable:5};
 // Presentation follows the already validated escape point. Recovery and the
 // five-second protection begin together. A short landing recovery precedes control.
 run.foot.ejection={at:run.time,x:run.foot.x,y:run.foot.y,seatX:seat.x,seatY:seat.y,yaw:c.yaw,incomingSpeed,side:(run.foot.x-c.x)*Math.cos(c.yaw)-(run.foot.y-c.y)*Math.sin(c.yaw)<0?1:-1};
 run.grace=Math.max(run.grace,5);run.finishHold=0;run.contact=0;
 Object.assign(run.panic,{phase:'panic',age:0,remaining:9,intensity:1,serial:run.panic.serial+1});
 run.message=run.checkpoint===2?'CART WRECKED · RUN! Use the small maintenance gaps, then hold Use inside the powered garage.':'CART WRECKED · RUN! Use cover and small fence gaps. Both relay shelters still work on foot.';run.messageTime=6;
 run.events.push({type:'abandon-cart',time:run.time});return true;
}

// Cart-style steering on foot; retain small swept steps and sliding collision.
export function moveRunner(run,input,dt){
 const p=run.foot;if(p.ejection&&run.time-p.ejection.at<.86){p.speed=0;p.driveSpeed=0;return false;}
 const old={x:p.x,y:p.y,yaw:p.yaw},side=clamp(input.steer||0,-1,1),forward=clamp(input.throttle||0,-1,1);
 p.yaw=angleDelta(p.yaw+side*2.6*dt*(forward<0?-1:1),0);
 updateRunnerLook(p,input,dt);
 const yaw=p.yaw,dx=Math.sin(yaw)*forward,dy=Math.cos(yaw)*forward;
 p.travelSign=forward<0?-1:1;
 const targetSpeed=input.brake||!forward?0:({path:7.2,rough:6.6,wet:6.4,sand:4.8}[p.surface]||7.2);
 p.driveSpeed=input.brake||!forward?0:(p.driveSpeed||0)+(targetSpeed-(p.driveSpeed||0))*(1-Math.exp(-dt*18));
 const amount=p.driveSpeed*dt,steps=Math.max(1,Math.ceil(amount/.06));let touched=false;
 for(let i=0;i<steps;i++){
  const from={x:p.x,y:p.y,yaw:p.yaw},sx=dx*amount/steps,sy=dy*amount/steps;
  let best=from,score=0,bestHit=false;
  for(const [mx,my]of [[sx,sy],[sx,0],[0,sy]]){
   const candidate={...p,x:from.x+mx,y:from.y+my};if(blocked(candidate,.32))continue;
   constrainFeatureMotion(candidate,from,'foot',run);if((run.wreck?.crush??0)<1)constrainVehicleMotion(candidate,from,run.cart,'foot','cart');
   const hit=constrainVehicleMotion(candidate,from,run.joe,'foot','mower');
   const progress=(candidate.x-from.x)*dx+(candidate.y-from.y)*dy;
   if(progress>score){best=candidate;score=progress;bestHit=hit;}
   if(mx===sx&&my===sy&&Math.abs(candidate.x-from.x-sx)<.00001&&Math.abs(candidate.y-from.y-sy)<.00001)break;
  }p.x=best.x;p.y=best.y;touched||=bestHit;
 }
 p.speed=distance(old,p)/Math.max(dt,.0001);
 // Face actual swept motion: a diagonal stopped by a fence must not leave
 // the runner facing the blocked direction while sliding along the boards.
 if(p.speed>.025)p.moveYaw=angleDelta(Math.atan2(p.x-old.x,p.y-old.y)+(forward<0?Math.PI:0),0);
 else p.moveYaw=p.yaw;
 p.steer=side;return touched;
}
