import * as THREE from './vendor/three/three.module.js';
import {strikeDebrisSample,STRIKE_DEBRIS_COUNT} from './under-green-strike-debris.js';
import {organicContactStats} from './under-green-organic-contact.js';

export function createStrikeDebris(scene){
 const capacity=8*STRIKE_DEBRIS_COUNT,geometry=new THREE.IcosahedronGeometry(1,0),alphas=new THREE.InstancedBufferAttribute(new Float32Array(capacity),1);
 geometry.setAttribute('chipAlpha',alphas);alphas.setUsage(THREE.DynamicDrawUsage);
 const material=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,depthWrite:false});
 material.userData.drainParticleLight=true;
 material.onBeforeCompile=s=>{
  s.vertexShader='attribute float chipAlpha;varying float chipFade;\n'+s.vertexShader;
  s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nchipFade=chipAlpha;');
  s.fragmentShader='varying float chipFade;\n'+s.fragmentShader;
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=chipFade;\nif(diffuseColor.a<.01)discard;');
 };
 material.customProgramCacheKey=()=> 'drain-masonry-chips-v2';
 const mesh=new THREE.InstancedMesh(geometry,material,capacity),dummy=new THREE.Object3D();mesh.name='Scythe masonry contact flecks';mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(mesh);
 const stone=new THREE.Color(0x827760),soil=new THREE.Color(0x827050);for(let i=0;i<capacity;i++)mesh.setColorAt(i,stone);mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
 let count=0,last=null;
 return {
  update(run,reduced=false,extraContacts=null,extraTime=run.time){
   count=0;last=null;
   if(!reduced){
    for(const contact of run.sceneryContacts||[])for(let i=0;i<STRIKE_DEBRIS_COUNT&&count<capacity;i++){
     const p=strikeDebrisSample(contact,i,run.time);if(!p)continue;
     dummy.position.set(p.x,p.height,-p.y);dummy.rotation.set(p.rotation,p.rotation*.7,p.rotation*.4);dummy.scale.set(p.size,p.size*.55,p.size*.8);dummy.updateMatrix();mesh.setMatrixAt(count,dummy.matrix);mesh.setColorAt(count,contact.material==='masonry'?stone:soil);alphas.setX(count++,p.alpha);last=contact;
    }
    if(extraContacts?.length)for(const contact of extraContacts)for(let i=0;i<STRIKE_DEBRIS_COUNT&&count<capacity;i++){
     const p=strikeDebrisSample(contact,i,extraTime);if(!p)continue;
     dummy.position.set(p.x,p.height,-p.y);dummy.rotation.set(p.rotation,p.rotation*.7,p.rotation*.4);dummy.scale.set(p.size*1.3,p.size*.75,p.size);dummy.updateMatrix();mesh.setMatrixAt(count,dummy.matrix);mesh.setColorAt(count,contact.material==='masonry'?stone:soil);alphas.setX(count++,p.alpha);
    }
   }
   mesh.count=count;mesh.visible=count>0;if(count){mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,count*16);mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.clearUpdateRanges();mesh.instanceColor.addUpdateRange(0,count*3);mesh.instanceColor.needsUpdate=true;alphas.clearUpdateRanges();alphas.addUpdateRange(0,count);alphas.needsUpdate=true;}
  },
  stats:()=>({active:count,capacity,last,attributeBytes:capacity*20*4,organic:organicContactStats()}),
  dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();}
 };
}
