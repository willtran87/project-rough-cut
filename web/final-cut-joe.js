import * as THREE from './vendor/three/three.module.js';
import {solveTwoBoneGrip} from './two-bone-ik.js?v=20261221-perf-audit';
import {clamp} from './final-cut-course.js';
import {CAB,cabPerformance} from './final-cut-cab.js';
import {transferPose} from './final-cut-transfer.js?v=20261221-perf-audit';
import {EXIT_START,EXIT_DURATION,EXIT_END} from './final-cut-ending.js';
import {clampTwoBoneTarget,computeTauntPerformance,computeHitReaction,computePostWreckWalkAddons,createJoeExplosionDebris,applyDramaticDefeatAndBloat} from './final-cut-joe-climax.js';
import {pruneAnimationClips} from './animation-clip-prune.js';

const _v0=new THREE.Vector3(),_v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_v3=new THREE.Vector3(),_v4=new THREE.Vector3(),_v5=new THREE.Vector3(),_v6=new THREE.Vector3(),_v7=new THREE.Vector3();
const _q0=new THREE.Quaternion(),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_e0=new THREE.Euler(),_footPts=[new THREE.Vector3(),new THREE.Vector3()],_handFrames=[new THREE.Quaternion(),new THREE.Quaternion()];
const _worldUp=new THREE.Vector3(0,1,0);

// Reparent the single shipped Joe actor; never leave a second person in the
// cab. The existing gait is sampled by applied distance, so pause is exact.
export function createFinalCutJoe(actor,clips,scene,body,steering,cutControl){
 const bones=new Map();actor.traverse(o=>{if(o.isBone)bones.set(o.name,o);});
 const hips=bones.get('Hips'),spine=bones.get('Spine'),chest=bones.get('Chest'),head=bones.get('Head');
 const shoulders=[bones.get('ShoulderL')||bones.get('ClavicleL'),bones.get('ShoulderR')||bones.get('ClavicleR')];
 const base=[...bones.values()].map(b=>({b,p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()})),cabPose=base.map(v=>({...v,p:v.p.clone(),q:v.q.clone(),s:v.s.clone()})),restScales=base.map(v=>v.s.clone());
 const actorMeshes=[];actor.traverse(o=>{if(o.isMesh&&o.name!=='MowerRigidBody'&&!o.name.startsWith('Wheel'))actorMeshes.push(o);});
 let bodyVisible=true;
 const setBodyVisible=vis=>{if(bodyVisible===vis)return;bodyVisible=vis;for(const m of actorMeshes)m.visible=vis;};
 const explosion=createJoeExplosionDebris(scene);
 pruneAnimationClips(clips,actor);
 const mixer=new THREE.AnimationMixer(actor),walkClip=clips.find(c=>c.name.includes('PushWalk')),idleClip=clips.find(c=>c.name.includes('PlantedIdle'));
 const walk=walkClip&&mixer.clipAction(walkClip),idle=idleClip&&mixer.clipAction(idleClip);walk?.play();idle?.play();
 let visiblePhase='cab',handError=0,footError=0,action='hold-course',transfer=null,performancePose=null;
 const handSlots=[{side:-1,tx:0,ty:0,tz:0,ax:0,ay:0,az:0},{side:1,tx:0,ty:0,tz:0,ax:0,ay:0,az:0}];
 const footSlots=[{side:-1,tx:0,ty:0,tz:0,ax:0,ay:0,az:0,planted:false,surface:'',meta:false},{side:1,tx:0,ty:0,tz:0,ax:0,ay:0,az:0,planted:false,surface:'',meta:false}];
 let handCount=0,footCount=0;
 const recordHand=(s,t,hand)=>{hand.getWorldPosition(_v7);const h=handSlots[handCount++];h.side=s;h.tx=t.x;h.ty=t.y;h.tz=t.z;h.ax=_v7.x;h.ay=_v7.y;h.az=_v7.z;};
 const recordFoot=(s,t,foot,planted,surface,meta=true)=>{foot.getWorldPosition(_v7);const f=footSlots[footCount++];f.side=s;f.tx=t.x;f.ty=t.y;f.tz=t.z;f.ax=_v7.x;f.ay=_v7.y;f.az=_v7.z;f.planted=planted;f.surface=surface;f.meta=meta;};
 const arms=['L','R'].map((side,i)=>({idx:i,side:i===0?-1:1,shoulder:shoulders[i],upper:bones.get('UpperArm'+side),lower:bones.get('Forearm'+side),hand:bones.get('Hand'+side)}));
 const legs=['L','R'].map((side,i)=>({side:i===0?-1:1,upper:bones.get('Thigh'+side),lower:bones.get('Shin'+side),hand:bones.get('Foot'+side),target:CAB.feet[i]}));
 walk?.setEffectiveWeight(0);idle?.setEffectiveWeight(1);if(idle)idle.time=0;mixer.update(0);actor.updateWorldMatrix(true,true);
 const standingPose=base.map(v=>({...v,p:v.b.position.clone(),q:v.b.quaternion.clone(),s:v.b.scale.clone()}));
 const handBindLocal=arms.map(a=>a.hand?a.hand.quaternion.clone():new THREE.Quaternion());
 const inverseActor=actor.getWorldQuaternion(new THREE.Quaternion()).invert(),footRotations=legs.map(l=>inverseActor.clone().multiply(l.hand.getWorldQuaternion(new THREE.Quaternion())));

 // Solve 2-bone arm IK and align the hand naturally along the solved forearm (with optional wrist articulation),
 // eliminating stiff bind-pose wrist kinks while keeping exact wrist-pivot reach (< 0.001 m).
 function solveNaturalArm(a,targetWorld,poleWorld,wristRot=null,cabQuat=null,cabBlend=0){
  a.hand.getWorldQuaternion(_q0);
  const err=solveTwoBoneGrip(a.upper,a.lower,a.hand,targetWorld,poleWorld,_q0);
  a.hand.quaternion.copy(handBindLocal[a.idx]);
  if(wristRot){
   _e0.set(wristRot[0]||0,wristRot[1]||0,wristRot[2]||0,'XYZ');
   a.hand.quaternion.multiply(_q2.setFromEuler(_e0));
  }
  a.hand.updateWorldMatrix(false,true);
  if(cabQuat&&cabBlend>0){
   a.hand.getWorldQuaternion(_q2).slerp(cabQuat,cabBlend);
   a.lower.getWorldQuaternion(_q3).invert();
   a.hand.quaternion.copy(_q3.multiply(_q2));
   a.hand.updateWorldMatrix(false,true);
  }
  return err;
 }

 function standOnGround(j,hipOffset=null,gaitWeight=0){
  if(!j.feet)return;
  let minY=Infinity,swingSide=0,swingArc=0;
  for(let i=0;i<j.feet.length;i++){
   const f=j.feet[i];let fy;
   if(!f.step){fy=f.height-.12;}
   else{
    const t=clamp(f.step.age/f.step.duration,0,1),k=t*t*(3-2*t);
    fy=f.step.from.height+(f.step.to.height-f.step.from.height)*k-.12;
    swingSide=i===0?1:-1;swingArc=Math.sin(Math.PI*t);
   }
   if(fy<minY)minY=fy;
  }
  const turnBank=gaitWeight>0?clamp(j.turnRate||0,-1.8,1.8)*.024*gaitWeight:0;
  const gaitShiftX=gaitWeight>0?(swingSide*.026*swingArc+turnBank)*gaitWeight:0;
  const gaitDipY=gaitWeight>0?(-.016*(1-swingArc)-.008*Math.abs(turnBank))*gaitWeight:0;
  if(hipOffset||gaitWeight>0){
   const cy=Math.cos(j.yaw),sy=Math.sin(j.yaw);
   const hx=(hipOffset?.x||0)+gaitShiftX,hz=hipOffset?.z||0;
   actor.position.x=j.x+cy*hx-sy*hz;
   actor.position.z=-j.y+sy*hx+cy*hz;
   actor.position.y=minY+Math.min(0,(hipOffset?.y||0)+gaitDipY);
  }else{
   actor.position.y=minY;
  }
  actor.updateWorldMatrix(true,true);
  let lower=0;
  for(let i=0;i<legs.length;i++){const f=j.feet[i],pt=_footPts[i].set(f.x,f.height,-f.y),l=legs[i];l.upper.getWorldPosition(_v0);l.lower.getWorldPosition(_v1);l.hand.getWorldPosition(_v2);const length=_v0.distanceTo(_v1)+_v1.distanceTo(_v2)-.012,dx=pt.x-_v0.x,dz=pt.z-_v0.z;lower=Math.min(lower,pt.y+Math.sqrt(Math.max(.0001,length*length-dx*dx-dz*dz))-_v0.y);}
  actor.position.y+=lower;actor.updateWorldMatrix(true,true);
  actor.getWorldQuaternion(_q0);_v3.set(0,0,-1).applyQuaternion(_q0);
  for(let i=0;i<legs.length;i++){
   const l=legs[i],f=j.feet[i],pt=_footPts[i];l.upper.getWorldPosition(_v0);_v4.copy(pt).sub(_v0);_v5.copy(_v3).multiplyScalar(-_v4.dot(_worldUp)).addScaledVector(_worldUp,_v4.dot(_v3)).normalize();
   _q1.setFromAxisAngle(_worldUp,-f.yaw).multiply(footRotations[i]);
   if(f.step&&gaitWeight>0){
    const st=clamp(f.step.age/f.step.duration,0,1);
    const anklePitch=(st<.46?-Math.sin(st/.46*Math.PI)*.22:Math.sin((st-.46)/.54*Math.PI)*.16)*gaitWeight;
    _v6.set(Math.cos(f.yaw),0,Math.sin(f.yaw));
    _q1.premultiply(_q2.setFromAxisAngle(_v6,anklePitch));
   }
   footError=Math.max(footError,solveTwoBoneGrip(l.upper,l.lower,l.hand,pt,_v5,_q1));recordFoot(l.side,pt,l.hand,!f.step,f.step?'swing':'ground',true);
  }
 }
 function moveBetweenSupports(kind,t,reduced=false){
  transfer=transferPose(kind,t,body);action=kind;
  const {feet,orientation,seat,swingSide,swingPhase}=transfer;
  for(let i=0;i<standingPose.length;i++){const b=standingPose[i],c=cabPose[i];b.b.position.copy(b.p).lerp(c.p,seat);b.b.quaternion.copy(b.q).slerp(c.q,seat);b.b.scale.copy(b.s).lerp(c.s,seat);}
  const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
  const isExit=kind==='exit';
  const env=isExit&&!reduced?smooth(t/.07)*(1-smooth((t-.93)/.07)):0;
  const haul=env*Math.sin(clamp((t-.02)/.24,0,1)*Math.PI);
  const descend=env*smooth((t-.20)/.14)*(1-smooth((t-.68)/.14));
  const land=env*Math.sin(clamp((t-.66)/.21,0,1)*Math.PI);
  const recover=env*Math.sin(clamp((t-.82)/.15,0,1)*Math.PI);
  const stepSway=swingSide>=0?(swingSide===0?1:-1)*Math.sin(Math.PI*swingPhase):0;
  if(env>0){
   if(spine){
    spine.rotateX(.13*haul+.11*descend+.15*land-.02*recover);
    spine.rotateZ(-stepSway*.052*descend);
    spine.rotateY(-.08*haul+.05*stepSway*descend);
   }
   if(chest){
    chest.rotateX(.17*haul+.13*descend+.18*land-.05*recover);
    chest.rotateZ(-stepSway*.065*descend+.04*land);
    chest.rotateY(-.14*haul+.06*descend-.12*recover);
   }
   if(head){
    const stepScan=Math.sin(t*13.5)*.08*descend;
    const headShake=Math.sin((t-.82)*28)*.10*recover;
    head.rotateX(.16*haul+.26*descend+.15*land-.08*recover);
    head.rotateY(-.20*haul+stepScan+headShake);
    head.rotateZ(stepSway*.045*descend);
   }
  }
  actor.position.set(0,0,0);actor.quaternion.copy(orientation);actor.updateWorldMatrix(true,true);
  arms[0].hand?.getWorldQuaternion(_handFrames[0]);arms[1].hand?.getWorldQuaternion(_handFrames[1]);
  hips.getWorldPosition(_v0);const hipLocal=actor.worldToLocal(_v0),hip=_v6.copy(transfer.hip);
  hips.getWorldPosition(_v3);
  let ceiling=Infinity;
  for(let i=0;i<legs.length;i++){const l=legs[i];l.upper.getWorldPosition(_v1);l.lower.getWorldPosition(_v2);l.hand.getWorldPosition(_v4);const length=_v1.distanceTo(_v2)+_v2.distanceTo(_v4)-.012;_v1.sub(_v3);_v5.copy(feet[i].position).sub(hip).sub(_v1);const flat=_v5.x*_v5.x+_v5.z*_v5.z;ceiling=Math.min(ceiling,_v5.y+Math.sqrt(Math.max(.0001,length*length-flat)));}
  if(ceiling<0)hip.y+=ceiling;
  actor.position.copy(hip).sub(hipLocal.multiply(actor.scale).applyQuaternion(orientation));actor.updateWorldMatrix(true,true);
  for(let i=0;i<legs.length;i++){
   const l=legs[i],f=feet[i];l.upper.getWorldPosition(_v0);_v1.copy(f.position).sub(_v0);_v2.set(0,0,-1).applyQuaternion(orientation);_v3.set(0,1,0).applyQuaternion(orientation);
   _v4.copy(_v2).multiplyScalar(-_v1.dot(_v3)).addScaledVector(_v3,_v1.dot(_v2)).normalize().lerp(_v5.set(l.side*.15,0,-1).applyQuaternion(orientation),seat);
   _q0.copy(f.rotation).multiply(footRotations[i]);
   footError=Math.max(footError,solveTwoBoneGrip(l.upper,l.lower,l.hand,f.position,_v4,_q0));recordFoot(l.side,f.position,l.hand,f.planted,f.surface,true);
  }
  const tuck=smooth(t/.025)*(isExit?1-smooth((t-.94)/.06):1);
  const mudFlick=isExit&&!reduced?Math.sin((t-.82)*48)*recover:0;
  for(const a of arms){
   a.upper.getWorldPosition(_v0);a.lower.getWorldPosition(_v1);a.hand.getWorldPosition(_v2);
   const reach=_v0.distanceTo(_v1)+_v1.distanceTo(_v2);
   const balanceSpread=isExit?(.085*land+(a.side>0?mudFlick*.09:0)):0;
   const balanceDrop=isExit?(-.04*land+(a.side>0?Math.abs(mudFlick)*.05:0)):0;
   actor.localToWorld(_v3.set(a.side*(.28-.08*tuck+balanceSpread),.87+balanceDrop,.27+.05*land));
   if(isExit){
    if(a.side>0){
     body.worldToLocal(_v4.copy(_v0));
     const railY=clamp(1.94-.54*clamp((t-.14)/.50,0,1),1.18,2.25);
     body.localToWorld(_v5.set(1.44,railY,.20));
     const distance=_v0.distanceTo(_v5);
     const railWindow=smooth((t-.05)/.10)*(1-smooth((t-.64)/.10));
     const weight=clamp((reach*.95-distance)/.14,0,1)*Math.max(1-seat,railWindow)*railWindow;
     _v3.lerp(_v5,weight);
    }else{
     const wheelBrace=env*smooth((t-.02)/.07)*(1-smooth((t-.28)/.10));
     if(wheelBrace>.001){
      steering.localToWorld(_v5.set(-CAB.wheel.radius*.92,.04,0));
      const dWheel=_v0.distanceTo(_v5);
      _v3.lerp(_v5,clamp((reach*.95-dWheel)/.14,0,1)*wheelBrace);
     }
     const pillarWindow=env*smooth((t-.24)/.10)*(1-smooth((t-.56)/.10));
     if(pillarWindow>.001){
      body.localToWorld(_v5.set(.98,1.56,.44));
      const dPil=_v0.distanceTo(_v5);
      _v3.lerp(_v5,clamp((reach*.95-dPil)/.16,0,1)*pillarWindow*.85);
     }
    }
   }else if(a.side===-1){
    body.worldToLocal(_v4.copy(_v0));body.localToWorld(_v5.set(-1.48,clamp(_v4.y-.15,1.15,2.35),.2));
    const distance=_v0.distanceTo(_v5),weight=clamp((reach*.96-distance)/.12,0,1)*(1-seat);_v3.lerp(_v5,weight);
   }
   steering.localToWorld(_v4.set(a.side*CAB.wheel.radius*.94,0,0));_v3.lerp(_v4,seat);
   clampTwoBoneTarget(a.upper,a.lower,a.hand,_v3,.012);
   _v5.set(a.side,-.7,.2).lerp(_v6.set(a.side*.25,-.7,-.28),tuck).lerp(_v4.set(a.side,-.4,.35),seat).applyQuaternion(orientation);
   const wrist=isExit&&a.side>0&&Math.abs(mudFlick)>.001?[mudFlick*.45,0,mudFlick*.25]:null;
   handError=Math.max(handError,solveNaturalArm(a,_v3,_v5,wrist,_handFrames[a.idx],seat));
   recordHand(a.side,_v3,a.hand);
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
  const srcPose=out?base:cabPose;for(let i=0;i<srcPose.length;i++){const b=srcPose[i];b.b.position.copy(b.p);b.b.quaternion.copy(b.q);b.b.scale.copy(restScales[i]);b.s.copy(restScales[i]);}
  actor.rotation.order='XYZ';
  if(!out||arriving||j.phase!=='down'){setBodyVisible(true);explosion.update(0,0,-1,reduced);}
  if(!out){if(actor.parent!==body)body.add(actor);actor.position.set(0,1.05,.05);actor.rotation.set(0,0,0);sit(r,reduced);return;}
  if(actor.parent!==scene)scene.add(actor);
  const dismount=clamp((e.age-EXIT_START)/EXIT_DURATION,0,1),walking=j.phase==='walk'&&j.speed>.01;
  if((arriving&&j.phase==='board'&&j.climb>0)||j.phase==='dismount'){moveBetweenSupports(arriving?'board':'exit',arriving?j.climb:dismount,reduced);return;}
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
  // Three-act defeat sequence: dramatic stagger & fall -> convulsing pressurized bloat -> 3D explosion!
  if(!arriving&&r.won&&j.phase==='down'){
   handCount=0;
   action=applyDramaticDefeatAndBloat({e,j,reduced,actor,bones,arms,legs,standOnGround,solveTwoBoneGrip,solveNaturalArm,recordHand,explosion,setBodyVisible});
   return;
  }
  // Theatrical taunt repertoire + visceral directional golf-ball hit reactions while Joe blocks the road gate!
  if(!arriving&&r.won&&j.phase==='taunt'){
   const taunt=computeTauntPerformance(r,e,reduced);
   const hit=computeHitReaction(r,e,reduced);
   const w=hit?hit.weight:0,iw=1-w;
   const mix3=(a,b)=>[a[0]*iw+b[0]*w,a[1]*iw+b[1]*w,a[2]*iw+b[2]*w];
   const zero3=[0,0,0];
   const hipOff=hit?{x:taunt.hipOffset.x*iw+hit.hipOffset.x*w,y:taunt.hipOffset.y*iw+hit.hipOffset.y*w,z:taunt.hipOffset.z*iw+hit.hipOffset.z*w}:taunt.hipOffset;
   standOnGround(j,hipOff);
   const sRot=hit?mix3(taunt.spineRot,hit.spineRot):taunt.spineRot;
   const cRot=hit?mix3(taunt.chestRot,hit.chestRot):taunt.chestRot;
   const hRot=hit?mix3(taunt.headRot,hit.headRot):taunt.headRot;
   const hLocL=hit?mix3(taunt.handL,hit.handL):taunt.handL;
   const hLocR=hit?mix3(taunt.handR,hit.handR):taunt.handR;
   if(spine){spine.rotateX(sRot[0]);spine.rotateY(sRot[1]);spine.rotateZ(sRot[2]);}
   if(chest){chest.rotateX(cRot[0]);chest.rotateY(cRot[1]);chest.rotateZ(cRot[2]);}
   // Organic shoulder-girdle elevation & protraction when an arm reaches high or wide
   for(const a of arms){
    if(!a.shoulder)continue;
    const hLoc=a.side<0?hLocL:hLocR;
    const lift=clamp((hLoc[1]-1.22)/.55,0,1),wide=clamp((Math.abs(hLoc[0])-.28)/.42,0,1);
    a.shoulder.rotateZ(-a.side*(lift*.16+wide*.07));
    a.shoulder.rotateY(a.side*clamp((hLoc[2]-.25)/.45,0,1)*.10);
   }
   if(head){head.rotateX(hRot[0]);head.rotateY(hRot[1]);head.rotateZ(hRot[2]);}
   actor.updateMatrixWorld(true);
   handCount=0;
   action=w>.25?hit.action:taunt.action;
   for(const a of arms){
    if(!a.upper||!a.lower||!a.hand)continue;
    const hLoc=a.side<0?hLocL:hLocR;
    const pLoc=a.side<0?(hit?mix3(taunt.poleL,hit.poleL):taunt.poleL):(hit?mix3(taunt.poleR,hit.poleR):taunt.poleR);
    const tWrist=a.side<0?(taunt.wristL||zero3):(taunt.wristR||zero3);
    const hWrist=hit?(a.side<0?(hit.wristL||zero3):(hit.wristR||zero3)):zero3;
    const wRot=hit?mix3(tWrist,hWrist):tWrist;
    actor.localToWorld(_v0.set(hLoc[0],hLoc[1],hLoc[2]));
    clampTwoBoneTarget(a.upper,a.lower,a.hand,_v0);
    _v1.set(pLoc[0],pLoc[1],pLoc[2]).transformDirection(actor.matrixWorld);
    handError=Math.max(handError,solveNaturalArm(a,_v0,_v1,wRot));
    recordHand(a.side,_v0,a.hand);
   }
   return;
  }
  const wreckWalk=!arriving&&r.won&&j.phase==='walk'?computePostWreckWalkAddons(r,e,j,gait,reduced):null;
  standOnGround(j,wreckWalk?.hipOffset||null,reduced?0:gait);
  handCount=0;action=j.phase;
  const walkCycle=j.walk*2*Math.PI/(.46/.62);
  const idleBreath=!reduced&&gait<.99?Math.sin(r.time*1.65-.2*Math.cos(r.time*1.65))*.016*(1-gait):0;
  const turnLead=!reduced?clamp(j.turnRate||0,-1.8,1.8):0;
  if(spine&&gait>0){
   spine.rotateY(-Math.cos(walkCycle)*.028*(wreckWalk?1.35:1)*gait+turnLead*.04*gait);
   spine.rotateZ(Math.sin(walkCycle)*.022*(wreckWalk?1.3:1)*gait-turnLead*.025*gait);
   spine.rotateX((.024+(wreckWalk?.spineAddX||0)+.016*Math.cos(walkCycle*2-.25))*gait);
  }
  if(chest&&(gait>0||idleBreath)){
   chest.rotateY(-Math.cos(walkCycle-.28)*.046*(wreckWalk?1.45:1)*gait+turnLead*.06*gait+(wreckWalk?.chestAddY||0));
   chest.rotateZ(Math.sin(walkCycle-.24)*.026*(wreckWalk?1.35:1)*gait-turnLead*.03*gait+(wreckWalk?.chestAddZ||0));
   chest.rotateX(.042*gait+idleBreath+(wreckWalk?.chestAddX||0));
  }
  if(head&&(gait>0||idleBreath||Math.abs(turnLead)>.05)){
   head.rotateY(Math.cos(walkCycle-.12)*.024*gait+turnLead*.12+(wreckWalk?.headAddY||0));
   head.rotateZ(-Math.sin(walkCycle-.18)*.015*gait+(wreckWalk?.headAddZ||0));
   head.rotateX(-.022*gait-idleBreath*.45+(wreckWalk?.headAddX||0));
  }
  actor.updateMatrixWorld(true);
  for(const a of arms){
   if(!a.upper||!a.lower||!a.hand)continue;
   const armPhase=Math.sin(walkCycle-.18)*a.side;
   const strideAmp=wreckWalk?1.38:1;
   const swing=armPhase*.172*strideAmp*gait,lift=Math.max(0,armPhase)*.048*strideAmp*gait;
   const addX=wreckWalk?(a.side>0?wreckWalk.rightShakeX:(wreckWalk.leftAddX||0)):0;
   const addY=wreckWalk?(a.side>0?wreckWalk.rightShakeY:(wreckWalk.leftAddY||0)):0;
   const addZ=wreckWalk?(a.side>0?(wreckWalk.rightShakeZ||0):(wreckWalk.leftAddZ||0)):0;
   actor.localToWorld(_v0.set(a.side*(.272+(wreckWalk?.028:0)-.008*Math.abs(armPhase)*gait)+addX,.87+lift+addY,.27+swing+addZ));
   clampTwoBoneTarget(a.upper,a.lower,a.hand,_v0,.012);
   _v1.set(a.side*(.92+.06*armPhase*gait),-.68,.22-armPhase*.10*gait).transformDirection(actor.matrixWorld);
   const walkWrist=wreckWalk&&a.side>0&&wreckWalk.rightWrist?wreckWalk.rightWrist:[armPhase*.10*gait,0,0];
   handError=Math.max(handError,solveNaturalArm(a,_v0,_v1,walkWrist));
   recordHand(a.side,_v0,a.hand);
  }
 },stats:()=>({phase:visiblePhase,action,performance:performancePose,actors:1,parent:actor.parent===body?'rig':'world',position:actor.getWorldPosition(new THREE.Vector3()).toArray(),head:head?.getWorldPosition(new THREE.Vector3()).toArray(),handError,footError,targets:{hands:handSlots.slice(0,handCount).map(h=>({side:h.side,target:[h.tx,h.ty,h.tz],actual:[h.ax,h.ay,h.az]})),feet:footSlots.slice(0,footCount).map(f=>f.meta?{side:f.side,target:[f.tx,f.ty,f.tz],actual:[f.ax,f.ay,f.az],planted:f.planted,surface:f.surface}:{side:f.side,target:[f.tx,f.ty,f.tz],actual:[f.ax,f.ay,f.az]})},transfer:transfer?{kind:transfer.kind,progress:transfer.progress,seat:transfer.seat}:null}),dispose(){mixer.stopAllAction();explosion.dispose();}};
}
