import {featureBreakPose} from './back-nine-break-pose.js';
import {addCourseFeatureCraft} from './chase-feature-craft.js';
import {planterPlants} from './back-nine-shrub-craft.js';
import {terrainHeight,terrainSlope} from './course-terrain.js';
import {isDestructibleFeature,featurePose} from './course-destruction-state.js';
import {buildMaintenanceBay} from './back-nine-maintenance-bays.js';
// Authored solid landmarks, merged into the existing spatial/material batches.
// Shared pixel maps, opaque surfaces, no new lights, animation or draw loop.
export function buildCourseFeatures({THREE,COURSE,box:staticBox,put:staticPut,cylinder,sphere,circle,scene,batchVehicleParts,addPlant,stampParkedCart=null}){
 const destructibles=[],maintenanceBays=[];let current=null,plantedStrips=0,foliageClumps=0;
 // Preserve the existing detailed models. Only crushable fixtures leave the
 // permanent spatial batches; three material-batched chunks can fold/scatter.
 function put(g,type,x,y,z,sx=1,sy=1,sz=1,ry=0){
  if(!current)return staticPut(g,type,x,y,z,sx,sy,sz,ry);
  const f=current.feature,index=x<f.x-f.rx*.25?0:x>f.x+f.rx*.25?2:1;
  return staticPut(g,type,x-f.x,y,z+f.y,sx,sy,sz,ry,current.chunks[index]);
 }
 const unit=new THREE.BoxGeometry(1,1,1),box=(type,x,y,z,w,h,d,ry=0)=>put(unit,type,x,y,z,w,h,d,ry);

 const tire=new THREE.CylinderGeometry(1,1,1,12);tire.rotateZ(Math.PI/2);
 const log=new THREE.CylinderGeometry(.72,1,1,9);log.rotateZ(Math.PI/2);
 const pipe=new THREE.CylinderGeometry(1,1,1,10,1,true);pipe.rotateX(Math.PI/2);
 const rim=new THREE.TorusGeometry(1,.09,4,12);rim.rotateY(Math.PI/2);
 for(const [index,f]of COURSE.features.entries()){
  current=null;
  if(isDestructibleFeature(f)){
   const chunks=Array.from({length:3},()=>{const g=new THREE.Group();g.position.set(f.x,0,-f.y);scene.add(g);return g;});
   current={feature:f,chunks};destructibles.push(current);
  }
  const x=f.x,z=-f.y;if(!(stampParkedCart&&f.kind==='parked-cart'))addCourseFeatureCraft({THREE,f,box,put,cylinder,sphere});
  if(!['service-fence','fallen-tree'].includes(f.kind))staticBox('road',x,.029,z,f.rx*2+.7,.02,f.ry*2+.7);
  if(f.kind==='service-fence'){
   // Low estate windbreaks belong to the course rather than a construction
   // site. Preserve the exact barrier/gap envelope used by both vehicle hulls.
   {
    box('masonry',x,.16,z,f.rx*2,.32,.35);box('leaf',x,.85,z,f.rx*2,1.35,.28);
    box('leaf',x,1.53,z,f.rx*2-.15,.16,.24);
    for(const side of [-1,1]){box('wood',x+side*(f.rx-.12),.9,z,.22,1.8,.3);box('brass',x+side*(f.rx-.12),1.54,z,.24,.13,.32);}
    continue;
   }
  }else if(f.kind==='parked-cart'){
   if(stampParkedCart){stampParkedCart(x,z,put);continue;}
   box('iron',x,.4,z,2.22,.18,3.56);
   box('paint',x,.54,z-.38,2.14,.16,.84);box('rubber',x,.625,z-.38,1.98,.025,.76);
   box('paint',x,.69,z+.22,2.16,.44,1.02);
   box('paint',x,.76,z+1.18,2.24,.70,.92);box('paint',x,.73,z-1.24,2.16,.62,.74);
   box('paint',x,1.02,z-1.08,.44,.07,.88);
   box('rubber',x,.43,z-1.82,1.98,.11,.12);box('rubber',x,.44,z+1.82,1.88,.11,.12);
   box('seat',x,.93,z+.14,1.92,.18,.82);box('seat',x,1.24,z+.55,1.92,.58,.18);
   box('paint',x,2.02,z+.04,2.46,.11,3.66);box('paint',x,2.095,z+.04,2.12,.06,3.32);
   box('paint',x,1.15,z-1.12,1.96,.16,.03);box('rubber',x,1.24,z-1.12,2.02,.03,.045);
   for(const side of [-1,1]){
    for(const dz of [-1.22,1.28]){
     box('iron',x+side*1.02,1.44,z+dz,.06,1.22,.06);
     put(tire,'rubber',x+side*1.08,.39,z+dz,.36,.4,.4);
     put(tire,'iron',x+side*1.23,.39,z+dz,.04,.24,.24);
     put(tire,'rust',x+side*1.26,.39,z+dz,.03,.11,.11);
     box('rubber',x+side*1.12,.72,z+dz,.14,.06,.76);
    }
    box('iron',x+side*.98,1.12,z+.22,.05,.28,.62);box('seat',x+side*.98,1.26,z+.22,.09,.06,.48);
    box('iron',x+side*.7,.80,z-1.62,.32,.16,.035);box('rubber',x+side*.7,.80,z-1.64,.26,.11,.02);
    box('paint',x+side*1.13,.76,z+.9,.025,.2,.48);
   }
   box('rubber',x,.98,z-.72,1.92,.18,.38);
   box('iron',x-.48,1.08,z-.62,.06,.34,.06);put(rim,'rubber',x-.48,1.24,z-.54,.24,.24,.24);
  }else if(f.kind==='trailer'){
   // Most former loose trailers become orderly grounds stores. Their visible
   // walls occupy the same solid footprint, so the branching lanes stay fair.
   if(f.id!=='reservoir-trailer'){
    box('masonry',x,.35,z,4.8,.7,6.2);
    maintenanceBays.push(buildMaintenanceBay({THREE,f,box,put,cylinder}));
    for(const side of [-1,1]){box('iron',x+side*2.32,1.45,z,.1,2.5,6.12);box('weatherboard',x+side*2.34,2.8,z,.16,.18,6.25);}
    const roof=new THREE.BoxGeometry(5,.12,3.25);for(const side of [-1,1]){const g=roof.clone();g.rotateX(side*.16);put(g,'roof',x,3.03,z+side*1.55);g.dispose();}roof.dispose();
    box('iron',x,3.3,z,5,.1,.16);box('paint',x-1.75,2,z+3.1,.45,.24,.025);
    for(let n=0;n<3;n++)box('iron',x+2.39,2-n*.12,z-1.6,.025,.045,.8);
    // A common architectural kit ties the stores back to the clubhouse.
    for(const side of [-1,1]){box('stone',x+side*2.2,1.53,z+3.08,.18,2.35,.16);box('iron',x+side*2.4,2.86,z,.09,.09,6.3);box('iron',x+side*2.38,1.47,z-2.8,.075,2.75,.075);}
    box('iron',x-2.36,1.8,z-.65,.04,1,1.3);box('wet',x-2.39,1.8,z-.65,.025,.8,1.1);box('paint',x-2.41,1.8,z-.65,.025,.84,.055);box('stone',x-2.43,1.27,z-.65,.18,.1,1.4);
    continue;
   }
   box('iron',x,.72,z,4.6,.28,5.2);box('weatherboard',x,.92,z,4.3,.18,5.1);
   for(const side of [-1,1]){
    for(const dz of [-1.6,1.6]){put(tire,'rubber',x+side*2.18,.52,z+dz,.46,.52,.52);put(tire,'iron',x+side*2.43,.52,z+dz,.025,.27,.27);put(tire,'rust',x+side*2.45,.52,z+dz,.035,.11,.11);}
    for(let n=0;n<3;n++)box('weatherboard',x+side*2.13,1.22+n*.3,z,.12,.25,5.05);
    for(const dz of [-2.4,0,2.4])box('rust',x+side*2.21,1.48,z+dz,.08,1.25,.12);
    box('iron',x+side*1.5,.5,z, .12,.18,5.3);
   }
   for(const dz of [-2.48,2.48]){for(let n=0;n<3;n++)box('weatherboard',x,1.22+n*.3,z+dz,4.3,.25,.12);for(const dx of [-1.7,1.7])box('rust',x+dx,1.45,z+dz,.12,1.2,.08);}
   box('iron',x,.67,z+2.85,.2,.16,.7);put(cylinder,'iron',x,.38,z+3,.1,.62,.1);
   // Secured, aligned turf rolls: a working grounds crew's trailer, not debris.
   for(let n=0;n<3;n++){const roll=new THREE.CylinderGeometry(.3,.3,3.4,10);roll.rotateZ(Math.PI/2);put(roll,'leaf',x,1.35,z-.8+n*.8);roll.dispose();}
   for(const side of [-1,1])box('rubber',x+side*1.4,1.65,z,.06,.035,3.2);
   for(const side of [-1,1]){box('red',x+side*1.8,1.06,z+2.57,.24,.15,.035);box('brass',x+side*2.22,1.7,z-1.9,.025,.16,.32);}
  }else if(f.kind==='fallen-tree'){
   if(f.id!=='clubhouse-fall'){
    // Formal low planting strips define lanes without repeated storm wreckage.
    box('masonry',x,.23,z,9.9,.46,1.9);box('rough',x,.47,z,9.5,.025,1.65);
    for(let i=0;i<8;i++)put(sphere,'leaf',x-4.2+i*1.2,.60,z,.52,.22,.54);
    if(addPlant){plantedStrips++;for(const p of planterPlants(f)){addPlant(p,put);foliageClumps++;}}
    for(const side of [-1,1])box('stone',x,.5,z+side*.94,10,.08,.13);
    continue;
   }
   put(log,'wood',x,.58,z,9.6,.5,.5);put(tire,'weatherboard',x-4.81,.58,z,.025,.45,.45);
   for(let n=0;n<9;n++)box('iron',x-4+n,.75,z-.27,.06,.045,.2,.13*n);
   for(const side of [-1,1]){put(sphere,'wood',x+side*2.7,.48,z+side*.42,.7,.25,.42);put(sphere,'leaf',x+side*3.7,.48,z+side*.38,.8,.4,.55);}
   // Snapped branch shafts stay within the visible/log collision envelope.
   for(let n=0;n<4;n++){const branch=new THREE.CylinderGeometry(.025,.1,.8,6);branch.rotateZ(.8*(n%2?1:-1));put(branch,'wood',x-2+n*1.4,.98,z+(n%2?.3:-.3));branch.dispose();}
  }else{
   box('masonry',x,.18,z,6,.36,9);box('wet',x,.4,z,5.2,.035,7.8);
   for(const side of [-1,1]){box('masonry',x+side*2.8,.7,z,.4,1,9);box('stone',x+side*2.8,1.24,z,.44,.1,9);box('masonry',x,.7,z+side*4.3,5.6,1,.4);}
   for(let n=0;n<6;n++)box('iron',x-2.2+n*.86,1.24,z-2.9,.075,.08,2.3);
   for(let n=0;n<6;n++)box('sheen',x-1.8+n*.7,.425,z+.6+(n%3)*.45,.32,.008,.035);
   put(pipe,'rust',x+1.8,1.45,z-1.7,.34,.34,.9);put(pipe,'iron',x+1.8,1.45,z-.7,.32,.32,.6);
   box('iron',x-2.3,1.6,z+3.6,.12,1.3,.12);put(rim,'rust',x-2.3,1.9,z+3.6,.32,.32,.32);
   box('rust',x-2.9,.95,z+2,.055,.4,.8);box('brass',x-2.94,.95,z+2,.025,.22,.45);
  }
 }
 current=null;
 for(const d of destructibles){
  d.bounds=[];for(const chunk of d.chunks){batchVehicleParts(chunk);const bounds=new THREE.Box3();chunk.traverse(m=>{if(m.isMesh){m.geometry.computeBoundingBox();bounds.union(m.geometry.boundingBox);}});d.bounds.push(bounds);}
  // Until it is struck, a fixture's three chunks share one pose, so the same
  // triangles are drawn from one group merged by material: about half the
  // draws. The chunks take over, unchanged, the moment it breaks.
  const f=d.feature;d.intact=new THREE.Group();d.intact.position.set(f.x,0,-f.y);scene.add(d.intact);
  for(const chunk of d.chunks)for(const m of chunk.children)if(m.isMesh)d.intact.add(new THREE.Mesh(m.geometry,m.material));
  batchVehicleParts(d.intact);
 }unit.dispose();
 // One deliberate damaged patch foreshadows Joe; the rest of the estate is kept.
 for(const d of COURSE.decisions.filter(d=>d.id==='service-approach')){const x=d.wide.x+5,z=-d.entry.y+4;
  for(const side of [-1,1]){box('wet',x+side*.7,.046,z,.18,.008,5.4,.12);box('wood',x+side*.9,.12,z-1.3,.12,.12,1.1,side*.65);}
  box('wood',x,.09,z-2,.1,.1,2.1,.55);box('rust',x+.3,.13,z-1.1,.16,.05,.09);
 }
 tire.dispose();log.dispose();pipe.dispose();rim.dispose();
 let broken=0,warmed=false;const corner=new THREE.Vector3();
 return {count:COURSE.features.length,update(run,reduced=false){
  broken=0;
  for(const d of destructibles){
   const {feature:source,chunks,bounds}=d;
   const f=featurePose(run,source);
   const s=run.destruction?.features?.[f.id],active=s?.brokenAt!=null; if(active)broken++;
   const age=active?(reduced?.85:Math.min(.85,Math.max(0,run.time-s.brokenAt))):-1;
   const yaw=f.yaw||0;
   const poseKey=[f.x,f.y,yaw,active,age,s?.dx,s?.dy,s?.power,reduced].join(':');
   if(d.poseKey===poseKey)continue;d.poseKey=poseKey;
   // Both forms stay visible through loading so every buffer is uploaded.
   if(warmed){d.intact.visible=!active;for(const g of chunks)g.visible=active;}
   if(!active){
    d.intact.position.set(f.x,terrainHeight(f.x,f.y),-f.y);
    const slope=source.kind==='parked-cart'?terrainSlope(f.x,f.y,yaw):{pitch:0,roll:0};
    d.intact.rotation.set(slope.pitch,-yaw,slope.roll,'YXZ');
   }
   chunks.forEach((g,i)=>{
    if(!active){g.position.set(f.x,terrainHeight(f.x,f.y),-f.y);g.scale.set(1,1,1);g.rotation.set(0,0,0);return;}
    const p=featureBreakPose(f,i,Math.max(0,run.time-s.brokenAt),s,reduced);
    g.position.set(f.x+p.x,0,-f.y+p.z);g.scale.set(p.scaleX,p.scaleY,p.scaleZ);g.rotation.set(p.pitch,p.yaw,p.roll);g.updateMatrix();
    // Support every transformed chunk corner on the real terrain, including
    // long rails and compressed roofs on sloping fairways.
    let support=-Infinity;const b=bounds[i];
    if(!b.isEmpty())for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
     corner.set(x,y,z).applyMatrix4(g.matrix);support=Math.max(support,terrainHeight(corner.x,-corner.z)-corner.y);
    }
    g.position.y=(Number.isFinite(support)?support:terrainHeight(f.x,f.y))+.025+p.bounce;
   });
  }
 },finishWarm(){warmed=true;for(const d of destructibles)d.poseKey=null;},
  stats:()=>({total:destructibles.length,broken,plantedStrips,foliageClumps,maintenanceBays,intactDraws:destructibles.reduce((n,d)=>n+d.intact.children.length,0),chunkDraws:destructibles.reduce((n,d)=>n+d.chunks.reduce((k,g)=>k+g.children.length,0),0)})};
}
