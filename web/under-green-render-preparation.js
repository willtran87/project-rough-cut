import * as THREE from './vendor/three/three.module.js';
import {prepareRendering,waitForGPU,yieldPreparation} from './render-preparation.js';

// Compile/reflection alone leaves buffers, bones and morph textures cold. Submit
// the actual objects in bounded one-triangle batches, including hidden effects.
// A one-pixel viewport also warms drivers that defer pipeline creation until a
// nonempty draw; zero-index uploads alone leave that work for Joe's entrance.
// Instanced buffers are keyed by object identity, so clones cannot warm them.
export async function prepareDrainRendering(renderer,scene,camera,{extraMaterials=[],warmViews=null,software=false,onProgress=null}={}){
 const started=performance.now();
 let extraGroup=null,extraGeo=null;
 if(extraMaterials.length){
  extraGroup=new THREE.Group();extraGeo=new THREE.BufferGeometry();
  extraGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,-2,.01,0,-2,0,.01,-2]),3));
  extraGeo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,0,1,0,0,1,0,0,1]),3));
  extraGeo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,0,1]),2));
  for(const m of extraMaterials){const proxy=new THREE.Mesh(extraGeo,m);proxy.frustumCulled=false;extraGroup.add(proxy);}
  scene.add(extraGroup);
 }
 try{
 onProgress?.(.80);
 await prepareRendering(renderer,scene,camera,scene);
 onProgress?.(.88);
 scene.updateMatrixWorld(true);
 const meshes=[];scene.traverse(o=>{if(o.isMesh)meshes.push(o);});
 const warm=new THREE.Scene();warm.fog=scene.fog;warm.matrixWorldAutoUpdate=false;
 scene.traverseVisible(o=>{if(o.isLight){const light=o.clone();light.matrixWorld.copy(o.matrixWorld);warm.add(light);}});
 const lights=warm.children.length,autoClear=renderer.autoClear,shadowAuto=renderer.shadowMap.autoUpdate,shadowNeeds=renderer.shadowMap.needsUpdate;
 const viewport=renderer.getViewport(new THREE.Vector4()),scissor=renderer.getScissor(new THREE.Vector4()),scissorTest=renderer.getScissorTest();
 let batches=0,maxBatchMs=0;
 try{
  // Viewport clipping already bounds raster work. Preserve the real scissor
  // state as well, since drivers can specialize pipelines on raster state.
  renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.setViewport(0,0,1,1);
  for(let start=0;start<meshes.length;){
   const ranges=new Map(),states=[];let bytes=0;
   while(start<meshes.length&&states.length<24){
    const mesh=meshes[start],g=mesh.geometry;
    const size=Object.values(g.attributes).reduce((n,a)=>n+(a.data?.array||a.array).byteLength,g.index?.array.byteLength||0);
    if(states.length&&bytes+size>2*1024*1024)break;
    start++;bytes+=size;states.push([mesh,mesh.visible,mesh.frustumCulled,mesh.children,mesh.count]);mesh.children=[];
    if(!ranges.has(g)){
     ranges.set(g,{...g.drawRange,groups:g.groups});
     g.groups=g.groups.map(group=>({...group,start:0,count:Math.min(group.count,3)}));
    }
    g.setDrawRange(0,g.groups.length?Infinity:3);mesh.visible=true;mesh.frustumCulled=false;
    if(mesh.isInstancedMesh)mesh.count=Math.max(1,Math.min(1,mesh.instanceMatrix?.count||1));
    // Borrow traversal references only. Do not reparent or reorder the real
    // scene, change its transforms, or replace a skinned/instanced object.
    warm.children.push(mesh);
   }
   const slice=performance.now();
   try{renderer.render(warm,camera);}
   finally{
    for(const [g,r]of ranges){g.setDrawRange(r.start,r.count);g.groups=r.groups;}
    for(const [mesh,visible,culled,children,count]of states){mesh.visible=visible;mesh.frustumCulled=culled;mesh.children=children;if(mesh.isInstancedMesh)mesh.count=count;}
    warm.children.length=lights;
   }
   maxBatchMs=Math.max(maxBatchMs,performance.now()-slice);batches++;
   onProgress?.(.88+.05*(start/Math.max(1,meshes.length)));
   if(software||batches%6===0||start>=meshes.length)await waitForGPU(renderer);
   if(software||batches%2===0)await yieldPreparation();
  }
  // D3D11/ANGLE drivers defer final graphics PSO machine-code compilation until
  // non-clipped triangles actually hit the rasterizer in their real render state.
  // Sweep a tiny 4x4 viewport across each district and effect state during load.
  if(warmViews&&!software){
   renderer.setViewport(0,0,4,4);
   await warmViews(async()=>{await waitForGPU(renderer);await yieldPreparation();});
  }
 }finally{renderer.autoClear=autoClear;renderer.shadowMap.autoUpdate=shadowAuto;renderer.shadowMap.needsUpdate=shadowNeeds;renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);warm.children.length=lights;for(const o of warm.children)if(o.isLight)o.shadow?.dispose();}
 return {meshes:meshes.length,batches,maxBatchMs,milliseconds:performance.now()-started};
 }finally{if(extraGroup){scene.remove(extraGroup);extraGeo.dispose();}}
}
