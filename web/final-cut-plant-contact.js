import {RIG_BANK,rigParts} from './final-cut-rig.js?v=20261209-explosion-review';

// Transient visual history belongs to a run, never a save or the renderer.
// Record actual simulation substeps so a skipped presentation cannot leave a
// gap in the plants. Staging travel deliberately produces no advance warning.
const histories=(globalThis.__rcPlantHistories??=new WeakMap());
export const PLANT_RECOVERY_SECONDS=3.6;
const activePlantPhase=j=>j.phase==='pass'||j.phase==='reverse'||(j.phase==='turn'&&(j.inArena||!!j.attack?.inArena));
const pose=j=>({x:j.x,y:j.y,yaw:j.yaw,phase:j.phase,deployment:j.deployment,steering:j.steering||0,wingsBroken:j.wingsBroken||0,inArena:!!(j.inArena||j.attack?.inArena)});
export function recordPlantTravel(r,before){
 if(!activePlantPhase(before)&&!activePlantPhase(r.rig))return;
 let h=histories.get(r);if(!h){h={serial:0,steps:[]};histories.set(r,h);}
 const from=pose(before),to=pose(r.rig);
 // A phase boundary can finish a pass; retain its physical deployed pose.
 if(!activePlantPhase(to)){to.phase=from.phase;to.deployment=from.deployment;to.inArena=from.inArena;to.wingsBroken=from.wingsBroken;}
 h.steps.push({id:++h.serial,time:r.time,from,to});
 while(h.steps.length&&(r.time-h.steps[0].time>PLANT_RECOVERY_SECONDS||h.steps.length>512))h.steps.shift();
}
export function plantRecovery(age){return age<0||age>=PLANT_RECOVERY_SECONDS?0:Math.exp(-age*1.35)*(.88+.12*Math.cos(age*7))*(1-age/PLANT_RECOVERY_SECONDS);}
export function createPlantContacts(plants,onChange){
 const cells=new Map(),size=2,cellKey=(cx,cy)=>(cx+512)*1024+(cy+512);
 let minCX=Infinity,maxCX=-Infinity,minCY=Infinity,maxCY=-Infinity;
 plants.forEach((p,index)=>{
  const cx=Math.floor(p.x/size),cy=Math.floor(p.y/size),key=cellKey(cx,cy);
  if(cx<minCX)minCX=cx;if(cx>maxCX)maxCX=cx;if(cy<minCY)minCY=cy;if(cy>maxCY)maxCY=cy;
  if(!cells.has(key))cells.set(key,[]);cells.get(key).push(index);
 });
 let owner=null,serial=0,contacts=0;const last=new Map(),pending=new Map();
 const scratchPose={x:0,y:0,yaw:0,phase:'pass',deployment:0,steering:0,wingsBroken:0,inArena:false};
 function touch(j,time){
  if(!activePlantPhase(j)||!plants.length)return;
  const cx0=Math.floor((j.x-6)/size),cx1=Math.floor((j.x+6)/size),cy0=Math.floor((j.y-6)/size),cy1=Math.floor((j.y+6)/size);
  if(cx1<minCX||cx0>maxCX||cy1<minCY||cy0>maxCY)return;
  let boxes=null;const s=Math.sin(j.yaw),c=Math.cos(j.yaw);
  for(let cy=Math.max(minCY,cy0);cy<=Math.min(maxCY,cy1);cy++)for(let cx=Math.max(minCX,cx0);cx<=Math.min(maxCX,cx1);cx++){
   const bucket=cells.get(cellKey(cx,cy));if(!bucket)continue;
   if(!boxes){
    const parts=rigParts(j);
    const hasCenterReel=parts.some(pt=>pt.id==='reel-0');
    const allParts=hasCenterReel?parts:[...parts,{id:'reel-0',side:0,forward:RIG_BANK.reelForward,w:RIG_BANK.hinge*2,d:RIG_BANK.reelRadius*2,angle:0}];
    boxes=allParts.map(pt=>({id:pt.id,side:pt.side,forward:pt.forward,sa:Math.sin(pt.angle),ca:Math.cos(pt.angle),hx:pt.w/2,hy:pt.d/2,wx:j.x+c*pt.side+s*pt.forward,wy:j.y-s*pt.side+c*pt.forward}));
   }
   for(let bi=0;bi<bucket.length;bi++){
    const index=bucket[bi],p=plants[index],pdx=p.x-j.x,pdy=p.y-j.y;
    if(Math.abs(pdx)>7.14||Math.abs(pdy)>7.14)continue;
    const rx=pdx*c-pdy*s,ry=pdx*s+pdy*c;
    let hit=null;
    for(let pi=0;pi<boxes.length;pi++){
     const b=boxes[pi],ux=rx-b.side,uy=ry-b.forward,lx=ux*b.ca-uy*b.sa,ly=ux*b.sa+uy*b.ca;
     const qx=Math.max(0,Math.abs(lx)-b.hx),qy=Math.max(0,Math.abs(ly)-b.hy);
     if(qx*qx+qy*qy<=.0196){hit=b;break;}
    }
    if(!hit)continue;
    const dx=p.x-hit.wx+s*.55,dy=p.y-hit.wy+c*.55,length=Math.hypot(dx,dy)||1;
    const value={x:dx/length,z:-dy/length,time,part:hit.id};last.set(index,value);pending.set(index,value);contacts++;
   }
  }
 }
 return {
  update(r){
   if(owner!==r){for(const index of last.keys())onChange(index,{x:0,z:0,time:-1000});last.clear();owner=r;serial=0;contacts=0;touch(pose(r.rig),r.time);}
   const h=histories.get(r);
   for(const step of h?.steps||[]){if(step.id<=serial)continue;serial=step.id;if(r.time-step.time>PLANT_RECOVERY_SECONDS)continue;
    const distance=Math.hypot(step.to.x-step.from.x,step.to.y-step.from.y),angle=Math.atan2(Math.sin(step.to.yaw-step.from.yaw),Math.cos(step.to.yaw-step.from.yaw));
    // Translation and turning are sampled at much finer spacing than a stem.
    const count=Math.max(1,Math.ceil((distance+Math.abs(angle)*5.4)/.12));
    scratchPose.phase=step.to.phase;scratchPose.deployment=step.to.deployment;scratchPose.steering=step.to.steering;scratchPose.wingsBroken=step.to.wingsBroken||0;scratchPose.inArena=!!step.to.inArena;
    for(let k=1;k<=count;k++){const t=k/count;scratchPose.x=step.from.x+(step.to.x-step.from.x)*t;scratchPose.y=step.from.y+(step.to.y-step.from.y)*t;scratchPose.yaw=step.from.yaw+angle*t;touch(scratchPose,step.time);}
   }
   for(const [index,value]of pending)onChange(index,value);pending.clear();
  },
  stats(r){return {contacts,active:[...last.values()].filter(p=>plantRecovery(r.time-p.time)>.001).length,historySamples:histories.get(r)?.steps.length||0,collisionSource:'rigParts',recoverySeconds:PLANT_RECOVERY_SECONDS};},
  sample(index,time){const p=last.get(index);return p?{...p,strength:plantRecovery(time-p.time)}:null;}
 };
}

// Identical analytic response for color and depth shaders, with rooted bases.
export const plantContactGLSL=`
 attribute vec3 plantHit;
 float plantRecovery(float age){
  return age<0.0||age>=3.6?0.0:exp(-age*1.35)*(.88+.12*cos(age*7.0))*(1.0-age/3.6);
 }
`;
