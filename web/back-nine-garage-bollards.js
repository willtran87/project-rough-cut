// The two entrance bollards of the service garage. They stand until Joe rams
// them: the first hit bends them inward, the second shears them and throws
// them down onto the bay floor.
import * as THREE from './vendor/three/three.module.js';

const POSTS=[-24.9,-21.1];
const ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
export function createGarageBollards(scene,materials){
 const root=new THREE.Group();root.name='BackNineGarageBollards';scene.add(root);
 const shaft=new THREE.CylinderGeometry(.18,.18,1.04,12),band=new THREE.CylinderGeometry(.185,.185,.18,12),stump=new THREE.CylinderGeometry(.19,.2,.09,12);
 const posts=POSTS.map((x,i)=>{
  // Pivot at the base so a bent post leans from the ground, not its middle.
  const pivot=new THREE.Group();pivot.position.set(x,0,-800);
  const iron=new THREE.Mesh(shaft,materials.iron);iron.position.y=.52;
  const brass=new THREE.Mesh(band,materials.brass);brass.position.y=.85;
  pivot.add(iron,brass);root.add(pivot);
  const base=new THREE.Mesh(stump,materials.rust||materials.iron);base.position.set(x,.045,-800);base.visible=false;root.add(base);
  return {pivot,base,x,side:i?1:-1};
 });
 let bent=0,fallen=0;
 return {root,update(run,reducedMotion=false){
  const s=run.siege,hits=s?.hits||0,sinceHit=run.time-(s?.hitAt??-99),breach=s?.breachedAt??null;
  for(const post of posts){
   const {pivot,base,x,side}=post;
   if(breach===null){
    // Bent a little further by each hit, with a brief shudder as it lands.
    const lean=hits*.3,shake=!reducedMotion&&sinceHit>=0&&sinceHit<.45?Math.sin(sinceHit*70)*.06*(1-sinceHit/.45):0;
    pivot.position.set(x,0,-800);pivot.rotation.set(-(lean+shake),0,-side*lean*.7);base.visible=false;
   }else{
    // Sheared at the base: thrown into the bay, tumbling, then at rest.
    const t=reducedMotion?1:ease((run.time-breach)/.7),hop=reducedMotion?0:Math.sin(Math.min(1,(run.time-breach)/.7)*Math.PI)*.45;
    pivot.position.set(x+side*.5*t,.18*t+hop,-800-(2.1+side*.35)*t);
    pivot.rotation.set(-(.3+(Math.PI/2-.3)*t),side*.7*t,side*.25*(1-t));base.visible=true;
   }
  }
  bent=breach===null?hits:0;fallen=breach===null?0:POSTS.length;
 },stats:()=>({posts:POSTS.length,bent,fallen}),
 dispose(){root.removeFromParent();shaft.dispose();band.dispose();stump.dispose();}};
}
