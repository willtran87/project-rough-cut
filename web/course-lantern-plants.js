import * as THREE from './vendor/three/three.module.js';
import * as PixelArt from './pixel-art.js';
import {createCourseVergeSurface} from './course-verge-material.js';

// A few knee-high plants stand just behind each path lantern, on the side away
// from the path, where the lamp shows their whole shape: flowering grass, fern
// and hosta, wildflowers. They use the verge's own source art and material, so
// they take lantern light, wind and the walker's contact exactly as it does.
// Scenery only: no hull, no footing change, and never on the walked centreline.
const CROPS=[[0,100,420,475],[835,100,419,475],[0,665,420,480]];
const rand=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export function createLanternPlants(parent,lamps,segments,{clear=()=>true,wind=null,contact=null,tint=null,padding=0}={}){
  const placements=CROPS.map(()=>[]),all=[];
  lamps.forEach((lamp,index)=>{
    // Outward is directly away from the nearest point of any authored path.
    let best=Infinity,ox=1,oz=0;
    for(const [a,b] of segments){const dx=b.x-a.x,dz=b.z-a.z,t=THREE.MathUtils.clamp(((lamp.x-a.x)*dx+(lamp.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1),px=lamp.x-a.x-dx*t,pz=lamp.z-a.z-dz*t,d=Math.hypot(px,pz);if(d<best&&d>.01){best=d;ox=px/d;oz=pz/d;}}
    const seed=index*17.3+lamp.x*3.1+lamp.z*.7,count=2+(rand(seed)>.45?1:0);
    for(let j=0;j<count;j++){
      const along=(j-(count-1)/2)*.62+(rand(seed+j*5+1)-.5)*.2,out=.42+rand(seed+j*5+2)*.34,h=.46+rand(seed+j*5+3)*.36;
      const x=lamp.x+ox*out-oz*along,z=lamp.z+oz*out+ox*along;
      if(!clear(x,z,h*.42))continue;
      const p={x,z,h,angle:rand(seed+j*5+4)*Math.PI,lamp:index};placements[Math.floor(rand(seed+j*5+5)*CROPS.length)%CROPS.length].push(p);all.push(p);
    }
  });
  const meshes=[],matrix=new THREE.Matrix4(),quaternion=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),position=new THREE.Vector3(),scale=new THREE.Vector3(),color=new THREE.Color();
  placements.forEach((list,kind)=>{
    if(!list.length)return;
    const foliage=createCourseVergeSurface(PixelArt.texture('rough-cut-verge-atlas-v1',CROPS[kind]));
    foliage.material.color.set(0xaab59a);
    const mesh=new THREE.InstancedMesh(foliage.geometry,foliage.material,list.length*2);mesh.receiveShadow=true;
    let i=0;for(const p of list)for(const turn of [0,Math.PI/2]){quaternion.setFromAxisAngle(up,p.angle+turn);matrix.compose(position.set(p.x,p.h/2,p.z),quaternion,scale.set(p.h*.95,p.h,1));mesh.setMatrixAt(i,matrix);mesh.setColorAt(i++,tint?tint(p.x,p.z,'verge',color):color.setRGB(1,1,1));}
    contact?.attach(mesh.material);wind?.bindGeometry(mesh.geometry,list.flatMap(p=>[p,p]));wind?.attach(mesh.material,.06);
    mesh.computeBoundingSphere();mesh.boundingSphere.radius+=padding;mesh.name='CourseLanternPlants-'+kind;parent.add(mesh);meshes.push(mesh);
  });
  return {meshes,placements:all,stats:()=>({plants:all.length,draws:meshes.length})};
}
