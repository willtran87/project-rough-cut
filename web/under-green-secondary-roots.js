import * as THREE from './vendor/three/three.module.js';
import {drainRootGeometry} from './under-green-root-geometry.js';

// Carry the main root's bark, ridges and taper into short offshoots. The
// profile's maximum is 1.08, so this radius preserves the old radial envelope.
export function putSecondaryRoot(put,points,radius,position=[0,0,0]){
 const curve=new THREE.CatmullRomCurve3(points);
 const {geometry}=drainRootGeometry(curve,radius/1.08,null,{taper:.92,lowDetail:true});
 geometry.userData.preserveDrainUV=true;
 const anchor=points[0];geometry.translate(-anchor.x,-anchor.y,-anchor.z);
 put(geometry,'root',anchor.x+position[0],anchor.y+position[1],anchor.z+position[2]);
 geometry.dispose();
}

export function putCeilingOffshoot(put,x,z){
 // Preserve the overhead clearance envelope while varying twist and lean per
 // bay position so ceiling offshoots never repeat at a single parallel angle.
 const s=Math.sin(x*12.73+z*7.31)*43758.5453,f=s-Math.floor(s),mirror=f>.5?-1:1;
 const rotation=new THREE.Euler(.14+f*.13,f*Math.PI*2,(.18+(1-f)*.16)*mirror);
 const points=[[0,.35,0],[.011*mirror,.16,-.008],[-.012*mirror,-.08,.009],[.005*mirror,-.33-.02*f,0]].map(p=>new THREE.Vector3(...p).applyEuler(rotation));
 putSecondaryRoot(put,points,.042+.006*f,[x,4.05,z]);
}
