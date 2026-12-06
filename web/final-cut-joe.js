import * as THREE from './vendor/three/three.module.js';
import {solveTwoBoneGrip} from './two-bone-ik.js?v=20261206-joe-pathing';
import {clamp} from './final-cut-course.js';
import {CAB,cabPerformance} from './final-cut-cab.js';
import {transferPose} from './final-cut-transfer.js?v=20261206-joe-pathing';
import {EXIT_START,EXIT_DURATION,EXIT_END} from './final-cut-ending.js';

const _v0=new THREE.Vector3(),_v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_v3=new THREE.Vector3(),_v4=new THREE.Vector3(),_v5=new THREE.Vector3(),_v6=new THREE.Vector3(),_v7=new THREE.Vector3();
const _q0=new THREE.Quaternion(),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_footPts=[new THREE.Vector3(),new THREE.Vector3()],_handFrames=[new THREE.Quaternion(),new THREE.Quaternion()];
const _worldUp=new THREE.Vector3(0,1,0);

// Reparent the single shipped Joe actor; never leave a second person in the
// cab. The existing gait is sampled by applied distance, so pause is exact.
export function createFinalCutJoe(actor,clips,scene,body,steering,cutControl){
 const bones=new Map();actor.traverse(o=>{if(o.isBone)bones.set(o.name,o);});
 const hips=bones.get('Hips'),spine=bones.get('Spine'),chest=bones.get('Chest'),head=bones.get('Head');
 const base=[...bones.values()].map(b=>({b,p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()})),cabPose=base.map(v=>({...v,p:v.p.clone(),q:v.q.clone(),s:v.s.clone()}));
 const mixer=new THREE.AnimationMixer(actor),walkClip=clips.find(c=>c.name.includes('PushWalk')),idleClip=clips.find(c=>c.name.includes('PlantedIdle'));
 const walk=walkClip&&mixer.clipAction(walkClip),idle=idleClip&&mixer.clipAction(idleClip);walk?.play();idle?.play();
 let visiblePhase='cab',handError=0,footError=0,action='hold-course',transfer=null,performancePose=null;
 const handSlots=[{side:-1,tx:0,ty:0,tz:0,ax:0,ay:0,az:0},{side:1,tx:0,ty:0,tz:0,ax:0,ay:0,az:0}];
 const footSlots=[{side:-1,tx:0,ty:0,tz:0,ax:0,ay:0,az:0,planted:false,surface:'',meta:false},{side:1,tx:0,ty:0,tz:0,ax:0,ay:0,az:0,planted:false,surface:'',meta:false}];
 let handCount=0,footCount=0;
 const recordHand=(s,t,hand)=>{hand.getWorldPosition(_v7);const h=handSlots[handCount++];h.side=s;h.tx=t.x;h.ty=t.y;h.tz=t.z;h.ax=_v7.x;h.ay=_v7.y;h.az=_v7.z;};
 const recordFoot=(s,t,foot,planted,surface,meta=true)=>{foot.getWorldPosition(_v7);const f=footSlots[footCount++];f.side=s;f.tx=t.x;f.ty=t.y;f.tz=t.z;f.ax=_v7.x;f.ay=_v7.y;f.az=_v7.z;f.planted=planted;f.surface=surface;f.meta=meta;};
 const arms=['L','R'].map((side,i)=>({side:i===0?-1:1,upper:bones.get('UpperArm'+side),lower:bones.get('Forearm'+side),hand:bones.get('Hand'+side)}));
 const legs=['L','R'].map((side,i)=>({side:i===0?-1:1,upper:bones.get('Thigh'+side),lower:bones.get('Shin'+side),hand:bones.get('Foot'+side),target:CAB.feet[i]}));
 walk?.setEffectiveWeight(0);idle?.setEffectiveWeight(1);if(idle)idle.time=0;mixer.update(0);actor.updateWorldMatrix(true,true);
 const standingPose=base.map(v=>({...v,p:v.b.position.clone(),q:v.b.quaternion.clone(),s:v.b.scale.clone()}));
 const inverseActor=actor.getWorldQuaternion(new THREE.Quaternion()).invert(),footRotations=legs.map(l=>inverseActor.clone().multiply(l.hand.getWorldQuaternion(new THREE.Quaternion())));
 function standOnGround(j){
  if(!j.feet)return;
  let minY=Infinity;
  for(let i=0;i<j.feet.length;i++){const f=j.feet[i];let fy;if(!f.step)fy=f.height-.12;else{const t=f.step.age/f.step.duration,k=t*t*(3-2*t);fy=f.step.from.height+(f.step.to.height-f.step.from.height)*k-.12;}if(fy<minY)minY=fy;}
  actor.position.y=minY;actor.updateWorldMatrix(true,true);
  let lower=0;
  for(let i=0;i<legs.length;i++){const f=j.feet[i],pt=_footPts[i].set(f.x,f.height,-f.y),l=legs[i];l.upper.getWorldPosition(_v0);l.lower.getWorldPosition(_v1);l.hand.getWorldPosition(_v2);const length=_v0.distanceTo(_v1)+_v1.distanceTo(_v2)-.012,dx=pt.x-_v0.x,dz=pt.z-_v0.z;lower=Math.min(lower,pt.y+Math.sqrt(Math.max(.0001,length*length-dx*dx-dz*dz))-_v0.y);}
  actor.position.y+=lower;actor.updateWorldMatrix(true,true);
  actor.getWorldQuaternion(_q0);_v3.set(0,0,-1).applyQuaternion(_q0);
  for(let i=0;i<legs.length;i++){const l=legs[i],f=j.feet[i],pt=_footPts[i];l.upper.getWorldPosition(_v0);_v4.copy(pt).sub(_v0);_v5.copy(_v3).multiplyScalar(-_v4.dot(_worldUp)).addScaledVector(_worldUp,_v4.dot(_v3)).normalize();_q1.setFromAxisAngle(_worldUp,-f.yaw).multiply(footRotations[i]);
   footError=Math.max(footError,solveTwoBoneGrip(l.upper,l.lower,l.hand,pt,_v5,_q1));recordFoot(l.side,pt,l.hand,!f.step,f.step?'swing':'ground',true);
  }
 }
 function moveBetweenSupports(kind,t){
  transfer=transferPose(kind,t,body);action=kind;
  const {feet,orientation,seat}=transfer;
  for(let i=0;i<standingPose.length;i++){const b=standingPose[i],c=cabPose[i];b.b.position.copy(b.p).lerp(c.p,seat);b.b.quaternion.copy(b.q).slerp(c.q,seat);b.b.scale.copy(b.s).lerp(c.s,seat);}
  // Solve from a fixed local origin, never from the preceding rendered pose.
  // This also makes a paused re-render bit-stable instead of accumulating
  // inverse-transform roundoff through the previous root position.
  actor.position.set(0,0,0);actor.quaternion.copy(orientation);actor.updateWorldMatrix(true,true);
  hips.getWorldPosition(_v0);const hipLocal=actor.worldToLocal(_v0),hip=_v6.copy(transfer.hip);
  hips.getWorldPosition(_v3);
  // Solve support reach before posing the knees. A lifted shoe cannot drag
  // the planted shoe off its tread or stretch the trailing leg.
  let ceiling=Infinity;
  for(let i=0;i<legs.length;i++){const l=legs[i];l.upper.getWorldPosition(_v1);l.lower.getWorldPosition(_v2);l.hand.getWorldPosition(_v4);const length=_v1.distanceTo(_v2)+_v2.distanceTo(_v4)-.012;_v1.sub(_v3);_v5.copy(feet[i].position).sub(hip).sub(_v1);const flat=_v5.x*_v5.x+_v5.z*_v5.z;ceiling=Math.min(ceiling,_v5.y+Math.sqrt(Math.max(.0001,length*length-flat)));}
  if(ceiling<0)hip.y+=ceiling;
  actor.position.copy(hip).sub(hipLocal.multiply(actor.scale).applyQuaternion(orientation));actor.updateWorldMatrix(true,true);
  for(let i=0;i<legs.length;i++){
   const l=legs[i],f=feet[i];l.upper.getWorldPosition(_v0);_v1.copy(f.position).sub(_v0);_v2.set(0,0,-1).applyQuaternion(orientation);_v3.set(0,1,0).applyQuaternion(orientation);
   // The knee pole follows the sagittal plane continuously; a fixed pole can
   // cross the lifted ankle axis and flip a knee halfway through a step.
   _v4.copy(_v2).multiplyScalar(-_v1.dot(_v3)).addScaledVector(_v3,_v1.dot(_v2)).normalize().lerp(_v5.set(l.side*.15,0,-1).applyQuaternion(orientation),seat);
   _q0.copy(f.rotation).multiply(footRotations[i]);
   footError=Math.max(footError,solveTwoBoneGrip(l.upper,l.lower,l.hand,f.position,_v4,_q0));recordFoot(l.side,f.position,l.hand,f.planted,f.surface,true);
  }
  const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);},tuck=smooth(t/.025)*(kind==='exit'?1-smooth((t-.94)/.06):1);
  for(const a of arms){
   a.upper.getWorldPosition(_v0);a.lower.getWorldPosition(_v1);a.hand.getWorldPosition(_v2);
   const reach=_v0.distanceTo(_v1)+_v1.distanceTo(_v2);actor.localToWorld(_v3.set(a.side*(.28-.1*tuck),.87,.27));
   if(a.side===(kind==='board'?-1:1)){body.worldToLocal(_v4.copy(_v0));body.localToWorld(_v5.set(kind==='board'?-1.48:1.48,clamp(_v4.y-.15,1.15,2.35),.2));const distance=_v0.distanceTo(_v5),weight=clamp((reach*.96-distance)/.12,0,1)*(1-seat);_v3.lerp(_v5,weight);}
   steering.localToWorld(_v4.set(a.side*CAB.wheel.radius*.94,0,0));_v3.lerp(_v4,seat);
   _v5.set(a.side,-.7,.2).lerp(_v6.set(a.side*.2,-.7,-.3),tuck).lerp(_v4.set(a.side,-.4,.35),seat).applyQuaternion(orientation);
   a.hand.getWorldQuaternion(_q0);
   handError=Math.max(handError,solveTwoBoneGrip(a.upper,a.lower,a.hand,_v3,_v5,_q0));recordHand(a.side,_v3,a.hand);
  }
 }
 function sit(r,reduced,blend=1){
  const pose=cabPerformance(r,reduced);action=pose.action;performancePose=pose;
  // The control owns the palm's orientation. Turning the chest must not
  // rotate a planted hand around the rim with the shoulder.
  actor.updateWorldMatrix(true,true);
  arms[0].hand?.getWorldQuaternion(_handFrames[0]);arms[1].hand?.getWorldQuaternion(_handFrames[1]);
  spine?.rotateZ((pose.chestRoll||0)*.4*blend);
  chest?.rotateY(pose.chestYaw*blend);chest?.rotateX((pose.chestPitch+pose.strain)*blend);chest?.rotateZ((pose.chestRoll||0)*.6*blend);
  head?.rotateY(pose.headYaw*blend);head?.rotateX(pose.headPitch*blend);head?.rotateZ(-(pose.chestRoll||0)*.45*blend);
  actor.updateWorldMatrix(true,true);steering.updateWorldMatrix(true,false);cutControl.updateWorldMatrix(true,false);
  for(const a of arms){
   if(!a.upper||!a.lower||!a.hand)continue;
   steering.localToWorld(_v0.set(a.side*CAB.wheel.radius*.94,0,0));
   if(a.side>0)_v0.lerp(cutControl.localToWorld(_v1.set(0,CAB.lever.length,0)),pose.rightLever);
   _v0.lerp(a.hand.getWorldPosition(_v1),1-blend);
   _v2.set(a.side,-.4,.35).transformDirection(body.matrixWorld);_q0.copy(_handFrames[a.side<0?0:1]);
   _v3.set(0,0,1).applyAxisAngle(_v4.set(1,0,0),CAB.wheel.tilt).transformDirection(body.matrixWorld);
   const wristWheel=clamp(pose.wheel,-.38,.38)*.48*(a.side>0?1-pose.rightLever:1)*blend;
   _q0.premultiply(_q1.setFromAxisAngle(_v3,wristWheel));
   if(a.side>0&&pose.rightLever>0){
    _q2.setFromAxisAngle(_v4.set(1,0,0).transformDirection(body.matrixWorld),-.28*pose.rightLever*blend);
    _q0.premultiply(_q2);
   }
   handError=Math.max(handError,solveTwoBoneGrip(a.upper,a.lower,a.hand,_v0,_v2,_q0));recordHand(a.side,_v0,a.hand);
  }
  for(const leg of legs){
   if(!leg.upper||!leg.lower||!leg.hand)continue;
   const t=leg.target;body.localToWorld(_v0.set(t.x,t.y,t.z)).lerp(leg.hand.getWorldPosition(_v1),1-blend);_v2.set(leg.side*.15,0,-1).transformDirection(body.matrixWorld);
   leg.hand.getWorldQuaternion(_q0);
   footError=Math.max(footError,solveTwoBoneGrip(leg.upper,leg.lower,leg.hand,_v0,_v2,_q0));recordFoot(leg.side,_v0,leg.hand,false,'',false);
  }
 }
 return {update(r,reduced){
  const e=r.ending,arriving=!r.won&&r.arrival.joe.phase!=='cab',j=arriving?r.arrival.joe:e.joe,out=arriving||(r.won&&e.age>=EXIT_START);visiblePhase=out?(arriving?'arrival-':'')+j.phase:'cab';
  handError=footError=0;handCount=footCount=0;action='on-foot';transfer=null;performancePose=null;
  const srcPose=out?base:cabPose;for(let i=0;i<srcPose.length;i++){const b=srcPose[i];b.b.position.copy(b.p);b.b.quaternion.copy(b.q);b.b.scale.copy(b.s);}
  if(!out){if(actor.parent!==body)body.add(actor);actor.position.set(0,1.05,.05);actor.rotation.set(0,0,0);sit(r,reduced);return;}
  if(actor.parent!==scene)scene.add(actor);
  const dismount=clamp((e.age-EXIT_START)/EXIT_DURATION,0,1),walking=j.phase==='walk'&&j.speed>.01;
  if((arriving&&j.phase==='board'&&j.climb>0)||j.phase==='dismount'){moveBetweenSupports(arriving?'board':'exit',arriving?j.climb:dismount);return;}
  const settle=clamp(j.settle||0,0,1),gait=walking?(1-settle*settle*(3-2*settle))*Math.min(1,j.speed/(arriving?1.65:1.45)):0;
  walk?.setEffectiveWeight(walking?1:0);idle?.setEffectiveWeight(walking?0:1);
  if(walk)walk.time=(j.walk/(.46/.62)%1)*walkClip.duration;
  if(idle)idle.time=reduced||arriving?0:(Math.max(0,e.age-EXIT_END)*.2)%idleClip.duration;mixer.update(0);
  // Three skips property writes when a sampled clip value has not changed.
  // Retain that raw sample before IK, so duplicate renders do not expose the
  // cab rest pose and a fresh reload produces the same skeleton.
  for(let i=0;i<base.length;i++){const b=base[i];b.p.copy(b.b.position);b.q.copy(b.b.quaternion);b.s.copy(b.b.scale);}
  // Use the same immutable standing pose as the stair transfer. Mixer blend
  // caches must not leave a different idle hip/arm pose at the first tread.
  for(let i=0;i<standingPose.length;i++){const b=standingPose[i];_v0.copy(b.b.position);b.b.position.lerpVectors(b.p,_v0,gait);_q0.copy(b.q).slerp(b.b.quaternion,gait);b.b.quaternion.copy(_q0);_v0.copy(b.b.scale);b.b.scale.lerpVectors(b.s,_v0,gait);}
  actor.position.set(j.x,0,-j.y);actor.rotation.set(0,-j.yaw,0);
  actor.updateMatrixWorld(true);
  standOnGround(j);
  // Struck: a short backward flinch. Finished: he goes over onto his back and stays there.
  if(!arriving&&r.won){
   const since=r.time-(e.hitAt??-99),flinch=!reduced&&since>=0&&since<.5&&j.phase!=='down'?Math.sin(since/.5*Math.PI)*.16:0;
   if(j.phase==='down'){const t=reduced?1:clamp(e.downAge/.75,0,1),k=t*t*(3-2*t);actor.rotation.order='YXZ';actor.rotation.x=-Math.PI/2*k;actor.position.y+=.06*k;actor.updateMatrixWorld(true);action='down';return;}
   if(flinch){actor.rotation.order='YXZ';actor.rotation.x=-flinch;actor.updateMatrixWorld(true);}
  }
  handCount=0;action=j.phase;
  const walkCycle=j.walk*2*Math.PI/(.46/.62);
  const idleBreath=!reduced&&gait<.99?Math.sin(r.time*1.65-.2*Math.cos(r.time*1.65))*.012*(1-gait):0;
  if(spine&&gait>0){
   spine.rotateY(-Math.cos(walkCycle)*.022*gait);
   spine.rotateZ(Math.sin(walkCycle)*.016*gait);
   spine.rotateX((.020+.014*Math.cos(walkCycle*2-.25))*gait);
  }
  if(chest&&(gait>0||idleBreath)){
   chest.rotateY(-Math.cos(walkCycle-.28)*.038*gait);
   chest.rotateZ(Math.sin(walkCycle-.24)*.022*gait);
   chest.rotateX(.038*gait+idleBreath);
  }
  if(head&&(gait>0||idleBreath)){
   head.rotateY(Math.cos(walkCycle-.12)*.024*gait);
   head.rotateZ(-Math.sin(walkCycle-.18)*.014*gait);
   head.rotateX(-.022*gait-idleBreath*.4);
  }
  actor.updateMatrixWorld(true);
  for(const a of arms){
   if(!a.upper||!a.lower||!a.hand)continue;
   const armPhase=Math.sin(walkCycle-.18)*a.side;
   const swing=armPhase*.165*gait,lift=Math.max(0,armPhase)*.044*gait;
   actor.localToWorld(_v0.set(a.side*(.272-.008*Math.abs(armPhase)*gait),.87+lift,.27+swing));
   _v1.set(a.side*(.92+.06*armPhase*gait),-.68,.22-armPhase*.10*gait).transformDirection(actor.matrixWorld);
   a.hand.getWorldQuaternion(_q0);
   handError=Math.max(handError,solveTwoBoneGrip(a.upper,a.lower,a.hand,_v0,_v1,_q0));
   recordHand(a.side,_v0,a.hand);
  }
  if(head&&j.phase==='fence')head.rotateX(.07);
 },stats:()=>({phase:visiblePhase,action,performance:performancePose,actors:1,parent:actor.parent===body?'rig':'world',position:actor.getWorldPosition(new THREE.Vector3()).toArray(),head:head?.getWorldPosition(new THREE.Vector3()).toArray(),handError,footError,targets:{hands:handSlots.slice(0,handCount).map(h=>({side:h.side,target:[h.tx,h.ty,h.tz],actual:[h.ax,h.ay,h.az]})),feet:footSlots.slice(0,footCount).map(f=>f.meta?{side:f.side,target:[f.tx,f.ty,f.tz],actual:[f.ax,f.ay,f.az],planted:f.planted,surface:f.surface}:{side:f.side,target:[f.tx,f.ty,f.tz],actual:[f.ax,f.ay,f.az]})},transfer:transfer?{kind:transfer.kind,progress:transfer.progress,seat:transfer.seat}:null}),dispose(){mixer.stopAllAction();}};
}
