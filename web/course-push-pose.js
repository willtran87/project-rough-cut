import * as THREE from './vendor/three/three.module.js';
import {solveTwoBoneGrip} from './two-bone-ik.js';

// Layer close-push anticipation, pursuit lean, search shoulder follow-through
// and corner banking over the traveled-distance gait while keeping the handle
// grip pinned via two-bone IK.
export function createCoursePushPose(root,bones){
  const spine=bones.get('Spine'),chest=bones.get('Chest');
  const arms=['L','R'].map(side=>({upper:bones.get('UpperArm'+side),lower:bones.get('Forearm'+side),hand:bones.get('Hand'+side)}));
  const available=!!spine&&!!chest&&arms.every(a=>a.upper&&a.lower&&a.hand);
  const changed=available?[spine,chest,...arms.flatMap(a=>[a.upper,a.lower,a.hand])]:[];
  const original=changed.map(b=>b.quaternion.clone());
  let applied=false,lean=0,yaw=0,roll=0,spineYaw=0,turnVel=0,lastHeading=null,lastTime=null;
  const state={available,lean:0,yaw:0,roll:0,gripError:0};
  const qAxis=new THREE.Vector3(),qRot=new THREE.Quaternion(),qWorld=new THREE.Quaternion(),qParentInv=new THREE.Quaternion();
  function rotateWorld(bone,axisLocal,angle,rootQuat){
    if(Math.abs(angle)<1e-6)return;
    qAxis.copy(axisLocal).applyQuaternion(rootQuat);
    qRot.setFromAxisAngle(qAxis,angle).multiply(bone.getWorldQuaternion(qWorld));
    bone.quaternion.copy(bone.parent.getWorldQuaternion(qParentInv).invert().multiply(qRot));
    bone.updateWorldMatrix(false,true);
  }
  function restore(){
    if(!applied)return;
    changed.forEach((b,i)=>b.quaternion.copy(original[i]));applied=false;
  }
  function update(frame,elapsed){
    if(!available)return;
    if(lastTime!==null&&frame.time<lastTime){lean=0;yaw=0;roll=0;spineYaw=0;turnVel=0;lastHeading=null;}
    lastTime=frame.time;
    const j=frame.joe;
    const heading=j?.effectHeading||0;
    if(elapsed>0){
      const dh=lastHeading===null?0:Math.atan2(Math.sin(heading-lastHeading),Math.cos(heading-lastHeading));
      lastHeading=heading;
      const rawTurn=THREE.MathUtils.clamp(dh/elapsed,-2.8,2.8);
      turnVel=THREE.MathUtils.lerp(turnVel,frame.reducedMotion?0:rawTurn,1-Math.exp(-elapsed*8));
      if(frame.reducedMotion&&Math.abs(turnVel)<1e-4)turnVel=0;
      const phase=frame.closeEscape?.phase;
      const wave=frame.reducedMotion||!j?0:1;
      const strideFactor=THREE.MathUtils.clamp((j?.effectSpeed||0)/3.0,0,1)*wave;
      const idleFactor=(1-strideFactor)*wave;
      const stepAngle=((j?.walkMeters||0)*(.16/(.46/.62)))*Math.PI*2;
      // Asymmetric respiratory wave + stationary non-repeating weight shift
      const bPhase=frame.time*(j?.mode==='chase'?3.15:1.68);
      const breath=wave*Math.sin(bPhase-.22*Math.cos(bPhase))*.0135;
      const idleSway=idleFactor*(.65*Math.sin(frame.time*1.15)+.35*Math.sin(frame.time*1.91+.6))*.012;
      const targetLean=(phase==='warning'?.12:phase==='push'?.23:phase==='recovery'?-.025:j?.mode==='chase'?.062:frame.inspecting?.035:.018*strideFactor)+breath+.020*Math.cos(stepAngle*2-.3)*strideFactor;
      const sRaw=frame.inspecting?Math.sin(frame.time*1.8):j?.mode==='search'?Math.sin(frame.time*.85):0;
      const searchYaw=wave*(frame.inspecting?sRaw*.058:j?.mode==='search'?Math.sign(sRaw)*Math.pow(Math.abs(sRaw),.75)*.105:0);
      const targetSpineYaw=turnVel*.026-.024*Math.sin(stepAngle)*strideFactor;
      const targetYaw=searchYaw+turnVel*.046+.038*Math.cos(stepAngle-.28)*strideFactor;
      const targetRoll=-turnVel*.032*THREE.MathUtils.clamp((j?.effectSpeed||0)/3,0,1)+.026*Math.sin(stepAngle-.22)*strideFactor+idleSway;
      const ease=1-Math.exp(-elapsed*11);
      lean=THREE.MathUtils.lerp(lean,targetLean,ease);
      yaw=THREE.MathUtils.lerp(yaw,targetYaw,ease);
      roll=THREE.MathUtils.lerp(roll,targetRoll,ease);
      spineYaw=THREE.MathUtils.lerp(spineYaw,targetSpineYaw,ease);
      if(Math.abs(lean)<2e-4&&targetLean===0)lean=0;
      if(Math.abs(yaw)<2e-4&&targetYaw===0)yaw=0;
      if(Math.abs(roll)<2e-4&&targetRoll===0)roll=0;
      if(Math.abs(spineYaw)<2e-4&&targetSpineYaw===0)spineYaw=0;
    }else if(lastHeading===null){
      lastHeading=heading;
    }
    state.lean=lean;state.yaw=yaw;state.roll=roll;state.gripError=0;
    if(!lean&&!yaw&&!roll&&!spineYaw)return;
    changed.forEach((b,i)=>original[i].copy(b.quaternion));applied=true;
    root.updateMatrixWorld(true);
    const rotation=root.getWorldQuaternion(new THREE.Quaternion());
    const grips=arms.map(a=>({position:a.hand.getWorldPosition(new THREE.Vector3()),rotation:a.hand.getWorldQuaternion(new THREE.Quaternion())}));
    rotateWorld(spine,new THREE.Vector3(1,0,0),-lean*.62,rotation);
    rotateWorld(spine,new THREE.Vector3(0,1,0),spineYaw,rotation);
    rotateWorld(spine,new THREE.Vector3(0,0,1),roll*.45,rotation);
    rotateWorld(chest,new THREE.Vector3(1,0,0),-lean*.38,rotation);
    rotateWorld(chest,new THREE.Vector3(0,1,0),yaw,rotation);
    rotateWorld(chest,new THREE.Vector3(0,0,1),roll*.55,rotation);
    arms.forEach((arm,i)=>{
      const side=Math.sign(root.worldToLocal(grips[i].position.clone()).x);
      const wave=frame.reducedMotion||!j?0:1;
      const elbowBreath=wave*Math.sin(frame.time*1.68+i*.8)*.034;
      const elbowSwing=THREE.MathUtils.clamp((j?.effectSpeed||0)/3.0,0,1)*wave*Math.sin(((j?.walkMeters||0)*(.16/(.46/.62)))*Math.PI*2-.2+(i===0?0:Math.PI))*.055;
      const pole=new THREE.Vector3(side*(.74+elbowBreath),-.44-.035*Math.abs(elbowSwing),.58+elbowSwing).applyQuaternion(rotation);
      state.gripError=Math.max(state.gripError,solveTwoBoneGrip(arm.upper,arm.lower,arm.hand,grips[i].position,pole,grips[i].rotation));
    });
  }
  return {restore,update,stats:()=>({...state})};
}
