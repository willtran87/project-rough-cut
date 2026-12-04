import * as THREE from './vendor/three/three.module.js';
import {HEADGATE} from './under-green-course.js';
import {mergeIndexedGeometries} from './indexed-geometry.js';

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};

export function headgateProgress(run){
 if(run.headgate)return 1;
 if(run.work?.id==='headgate'&&run.work.duration>0)return Math.max(0,Math.min(1,run.work.progress/run.work.duration));
 const banked=Math.min(2,run.stationBeats?.headgate||0);
 return banked>0?banked/3*.92:0;
}

// Vaulted hydraulic chamber off the north culvert, housing the upstream
// headgate relief wheel that unlocks the keeper's sluice barrier.
export function createHeadworksScene({scene,box,put,cyl,materials,makeSign,services}){
 // Twin vaulted masonry piers match OBSTACLES ('headworks-west-pier' / 'headworks-east-pier').
 for(const px of [-12.2,-7.8]){
  box('pumpStone',px,2.08,-82.5,.94,4.16,1.14);
  box('stone',px,.18,-82.5,.99,.36,1.19);
  box('stone',px,3.96,-82.5,.99,.34,1.19);
  for(const sy of [.85,2.1,3.35])box('iron',px,sy,-82.5,.97,.07,1.17);
 }
 // Twin arched throat lintels and recessed iron cheek frames at y = 76.9 (well above 2.2 m).
 for(const tx of [-14,-6]){
  box('iron',tx,3.88,-76.9,3.96,.24,.34);
  box('steel',tx,3.74,-76.9,3.88,.06,.38);
  for(const side of [-1,1])box('iron',tx+side*1.91,2.05,-76.9,.14,4.1,.34);
 }
 for(const ry of [80.2,85.0])box('iron',-10,3.98,-ry,11.9,.22,.28);
 // Overhead hydraulic relief mains (all >= 3.45 m height) tying the standpipe into the culvert.
 put(cyl,'iron',-10,3.58,-81.4,.18,10.8,.18,Math.PI/2,0,0);
 put(cyl,'iron',-10,3.58,-87.25,.19,11.6,.19,0,0,Math.PI/2);
 for(const y of [77.6,80.8,84.0,86.6]){
  put(cyl,'rust',-10,3.58,-y,.215,.16,.215,Math.PI/2,0,0);
  box('iron',-10,3.9,-y,.05,.52,.05);
  box('steel',-10,4.12,-y,.24,.06,.24);
 }
 // Flush brass operating-bay marks on the wet floor in front of the wheel.
 for(const side of [-1,1]){
  box('brass',HEADGATE.x+side*.48,.012,-(HEADGATE.y-1.25),.04,.016,.92);
  box('brass',HEADGATE.x,.012,-(HEADGATE.y-1.25+side*.46),.96,.016,.04);
 }
 // Wayfinding signs at the north culvert divider and above the relief standpipe.
 const entrySign=makeSign('← HEADGATE VALVE →',512,128);
 entrySign.scale.setScalar(.58);entrySign.position.set(-10,3.05,-74.4);scene.add(entrySign);
 services.sign(-10,74.4,0,.58);

 // Interactive Headgate Relief Valve pedestal at HEADGATE (-10, 86.5), facing south (+z).
 const root=new THREE.Group();root.position.set(HEADGATE.x,0,-HEADGATE.y);scene.add(root);
 box('machineRust',0,.01,0,.74,.02,.64,root);
 box('machineIron',0,.032,0,.68,.044,.58,root);
 for(const x of [-.27,.27])for(const z of [-.22,.22]){
  put(cyl,'machineSteel',x,.066,z,.024,.026,.024,0,0,0,root);
 }
 // Flanged cast-iron valve body and bonnet within the 0.75 x 0.65 collider.
 box('machineIron',0,.48,0,.58,.86,.48,root);
 box('machinePaint',0,.93,0,.62,.07,.52,root);
 put(cyl,'machineIron',0,.66,0,.22,.56,.22,Math.PI/2,0,0,root);
 put(cyl,'rust',0,.66,.24,.25,.05,.25,Math.PI/2,0,0,root);
 // Yoke columns and top bridge (1.49 m <= sightHeight 1.52 m).
 for(const x of [-.15,.15])put(cyl,'machineSteel',x,1.21,.06,.024,.52,.024,0,0,0,root);
 box('machineIron',0,1.47,.06,.38,.055,.12,root);
 // Rear vertical standpipe rising against the north wall (z = -1.12 => y = 87.62) up to the 3.58 m header.
 put(cyl,'iron',0,1.82,-1.12,.17,3.64,.17,0,0,0,root);
 put(cyl,'iron',0,.56,-.56,.14,1.12,.14,Math.PI/2,0,0,root);
 put(cyl,'rust',0,.56,-.28,.175,.07,.175,Math.PI/2,0,0,root);
 put(cyl,'rust',0,1.45,-1.12,.205,.08,.205,0,0,0,root);
 put(cyl,'rust',0,2.75,-1.12,.205,.08,.205,0,0,0,root);

 const vaultSign=makeSign('HEADGATE RELIEF',512,96);
 vaultSign.scale.setScalar(.34);vaultSign.position.set(0,2.38,-.92);root.add(vaultSign);

 // Moving rising brass screw stem.
 const stem=new THREE.Group();stem.userData.dynamic=true;stem.position.set(0,1.22,.06);root.add(stem);
 put(cyl,'brass',0,.14,0,.028,.44,.028,0,0,0,stem);

 // Moving red cast-iron spoked handwheel facing the operator (+z).
 const wheel=new THREE.Group();wheel.userData.dynamic=true;wheel.position.set(0,1.22,.28);root.add(wheel);
 const rim=new THREE.TorusGeometry(.27,.026,10,28);
 put(rim,'machineRed',0,0,0,1,1,1,0,0,0,wheel);rim.dispose();
 put(cyl,'brass',0,0,0,.068,.075,.068,Math.PI/2,0,0,wheel);
 put(cyl,'machineSteel',0,0,.042,.032,.03,.032,Math.PI/2,0,0,wheel);
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5;
  put(cyl,'machineRed',Math.cos(a)*.13,Math.sin(a)*.13,0,.016,.24,.016,0,0,a-Math.PI/2,wheel);
 }
 // Merge wheel sub-parts by material so rotating the wheel costs only 3 tiny draws.
 wheel.updateMatrixWorld(true);const wheelParts=new Map();
 for(const mesh of [...wheel.children]){
  if(!wheelParts.has(mesh.material))wheelParts.set(mesh.material,[]);
  wheelParts.get(mesh.material).push(mesh.geometry.clone().applyMatrix4(mesh.matrix));wheel.remove(mesh);
 }
 for(const [material,pieces]of wheelParts){wheel.add(new THREE.Mesh(mergeIndexedGeometries(pieces),material));pieces.forEach(g=>g.dispose());}

 // Status lamp on the front valve chest swaps amber -> green when vented.
 const status=box('amberSignal',0,.82,.255,.18,.09,.028,root);
 status.userData.dynamic=true;

 // Batch static housing pieces by material with drainStaticLight enabled.
 root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),parts=new Map(),original=[];
 root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  for(let p=mesh;p&&p!==root;p=p.parent)if(p.userData.dynamic)return;
  const g=mesh.geometry.clone().applyMatrix4(inverse.clone().multiply(mesh.matrixWorld));
  if(mesh.material.userData?.drainWorldUV){
   const span=mesh.material.userData.drainUVMetres||2,pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
   if(uv)for(let i=0;i<pos.count;i++){const xx=Math.abs(n.getX(i)),yy=Math.abs(n.getY(i)),zz=Math.abs(n.getZ(i));uv.setXY(i,(xx>yy&&xx>zz?pos.getZ(i):pos.getX(i))/span,(yy>xx&&yy>zz?pos.getZ(i):pos.getY(i))/span);}
  }
  if(!parts.has(mesh.material))parts.set(mesh.material,[]);
  parts.get(mesh.material).push(g);original.push(mesh);
 });
 for(const mesh of original)mesh.removeFromParent();
 for(const [material,geometries]of parts){
  const mesh=new THREE.Mesh(mergeIndexedGeometries(geometries),material);
  mesh.name='Headgate control housing';mesh.userData.drainStaticLight=true;
  root.add(mesh);geometries.forEach(g=>g.dispose());
 }

 let state={open:false,wheelAngle:0};
 return {
  root,
  update(run){
   const p=headgateProgress(run);
   wheel.rotation.z=-p*Math.PI*2.5;
   stem.position.y=1.22+p*.11;
   status.material=materials[p>=1?'greenSignal':'amberSignal'];
   state={open:p>=1,wheelAngle:wheel.rotation.z,stemLift:p*.11};
  },
  stats:()=>({...state,staticDraws:parts.size,wheelDraws:wheelParts.size}),
  dispose(){}
 };
}
