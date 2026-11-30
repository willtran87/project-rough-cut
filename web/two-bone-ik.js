import * as THREE from './vendor/three/three.module.js';
// Rotate a two-link skeletal chain toward a grip, preserving its bone lengths.
// The pole is an authored world-space bend direction, not a player target.
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_axis=new THREE.Vector3(),_bend=new THREE.Vector3(),_elbow=new THREE.Vector3(),_grip=new THREE.Vector3();
const _origin=new THREE.Vector3(),_current=new THREE.Vector3(),_desired=new THREE.Vector3(),_rot=new THREE.Quaternion(),_worldQ=new THREE.Quaternion(),_parentInv=new THREE.Quaternion();
function pointBone(bone,child,destination){
 bone.getWorldPosition(_origin);child.getWorldPosition(_current).sub(_origin).normalize();_desired.copy(destination).sub(_origin).normalize();
 _rot.setFromUnitVectors(_current,_desired).multiply(bone.getWorldQuaternion(_worldQ));
 bone.quaternion.copy(bone.parent.getWorldQuaternion(_parentInv).invert().multiply(_rot));bone.updateWorldMatrix(false,true);
}
export function solveTwoBoneGrip(upper,lower,hand,target,pole,handWorldRotation){
 upper.updateWorldMatrix(true,true);
 upper.getWorldPosition(_a);lower.getWorldPosition(_b);hand.getWorldPosition(_c);
 const first=_a.distanceTo(_b),second=_b.distanceTo(_c);_axis.copy(target).sub(_a);const requested=_axis.length();
 const reach=Math.max(Math.abs(first-second)+.0001,Math.min(first+second-.0001,requested));_axis.normalize();
 _bend.copy(pole).addScaledVector(_axis,-pole.dot(_axis)).normalize();
 const along=(first*first+reach*reach-second*second)/(2*reach),side=Math.sqrt(Math.max(0,first*first-along*along));
 _elbow.copy(_a).addScaledVector(_axis,along).addScaledVector(_bend,side);_grip.copy(_a).addScaledVector(_axis,reach);
 pointBone(upper,lower,_elbow);pointBone(lower,hand,_grip);
 hand.quaternion.copy(hand.parent.getWorldQuaternion(_parentInv).invert().multiply(handWorldRotation));hand.updateWorldMatrix(false,true);
 return hand.getWorldPosition(_c).distanceTo(target);
}
