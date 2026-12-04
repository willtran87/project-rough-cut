// Damp finish around the water: a slime line where each channel meets its
// retaining walls, rust weeping below every outlet, limescale runs under the
// gallery main, and thin standing puddles on the banks.
//
// One merged, lit, transparent mesh (one draw call) with one small painted
// atlas. Decals sit a few millimetres proud of surfaces that already exist;
// they add no collision, no height and no light.
import * as THREE from './vendor/three/three.module.js';
import {onFloor,solid} from './under-green-course.js';
import {channelNozzles} from './under-green-flow.js';

const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const TILE=128,WALL_HALF=.11; // boundary walls are 22 cm thick, centred on the floor edge
// Periodic value noise so a band can repeat along a wall without a seam.
function periodicNoise(u,v,cells,seed){
 const x=u*cells,y=v*cells,xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
 const at=(a,b)=>hash(((a%cells)+cells)%cells*17.3+b*59.1+seed);
 return (at(xi,yi)*(1-sx)+at(xi+1,yi)*sx)*(1-sy)+(at(xi,yi+1)*(1-sx)+at(xi+1,yi+1)*sx)*sy;
}
function dressingAtlas(){
 const size=TILE*2,canvas=document.createElement('canvas');canvas.width=canvas.height=size;const c=canvas.getContext('2d'),data=c.createImageData(size,size);
 const painters=[
  // Slime line: dense at the waterline, torn upward into drips.
  (u,v)=>{const ragged=.34+.3*periodicNoise(u,.2,8,1)+.22*periodicNoise(u,.6,16,2),drip=periodicNoise(u,.1,32,3)>.72?.3:0,edge=ragged+drip;
   const body=Math.max(0,1-v/edge),grain=.7+.3*periodicNoise(u,v,32,4);
   return [.10+.10*grain,.19+.14*grain,.09+.05*grain,Math.min(1,body*2.2)*(.55+.4*grain)];},
  // Rust weep: narrow under the fitting, spreading and thinning as it runs.
  (u,v)=>{const down=1-v,width=.1+down*.32+.06*periodicNoise(.3,v,8,5),centre=.5+.05*Math.sin(v*9),across=Math.abs(u-centre)/width;
   const runs=.55+.45*periodicNoise(u,.4,24,6),body=Math.max(0,1-across*across)*runs*(1-down*.55)*Math.min(1,down*8);
   return [.36+.12*runs,.18+.06*runs,.08,Math.min(.9,body*1.15)];},
  // Limescale: pale broken runs with a hard pixel edge.
  (u,v)=>{const down=1-v,lane=periodicNoise(u,.5,32,7),streak=lane>.66?(lane-.66)/.34:0,breakup=periodicNoise(u,v,16,8);
   const body=streak*(1-down*.8)*Math.min(1,down*10)*(breakup>.3?1:.35);
   return [.5,.52,.46,Math.min(.4,body*.9)];},
  // Puddle: an uneven dark sheet, thin at its rim.
  (u,v)=>{const px=u*2-1,py=v*2-1,angle=Math.atan2(py,px),rim=.78+.1*Math.sin(angle*3+.6)+.08*Math.cos(angle*5-1.2)+.04*Math.sin(angle*9),r=Math.hypot(px,py)/rim;
   return [.012,.03,.03,r<.82?.62:r<1?.3:0];}
 ];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const tile=(x<TILE?0:1)+(y<TILE?0:2),u=((x%TILE)+.5)/TILE,v=1-((y%TILE)+.5)/TILE,[r,g,b,a]=painters[tile](u,v);
  data.data.set([r*255,g*255,b*255,a*255].map(Math.round),(y*size+x)*4);
 }
 c.putImageData(data,0,0);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;return texture;
}

export function createDrainWetDressing({scene,waters,software=false}){
 if(software)return {stats:()=>({kind:'wet-dressing',decals:0,draws:0}),dispose(){}};
 const positions=[],normals=[],uvs=[],colours=[],indices=[],counts={slime:0,rust:0,scale:0,puddles:0};
 const centre=new THREE.Vector3(),uAxis=new THREE.Vector3(),vAxis=new THREE.Vector3(),normal=new THREE.Vector3(),corner=new THREE.Vector3(),turn=new THREE.Vector3();
 // tile: 0 slime, 1 rust, 2 scale, 3 puddle. The atlas inset avoids bleeding.
 function decal(tile,c,u,v,n,shade=1){
  const base=positions.length/3,flip=turn.crossVectors(u,v).dot(n)<0,inset=.5/TILE,u0=(tile%2)*.5+inset/2,u1=(tile%2)*.5+.5-inset/2,v0=tile<2?.5+inset/2:inset/2,v1=tile<2?1-inset/2:.5-inset/2;
  const corners=[[-1,-1,u0,v0],[1,-1,u1,v0],[1,1,u1,v1],[-1,1,u0,v1]];
  for(const [a,b,cu,cv]of flip?[corners[1],corners[0],corners[3],corners[2]]:corners){
   corner.copy(c).addScaledVector(u,a).addScaledVector(v,b);positions.push(corner.x,corner.y,corner.z);normals.push(n.x,n.y,n.z);uvs.push(cu,cv);colours.push(shade,shade,shade);
  }
  indices.push(base,base+1,base+2,base,base+2,base+3);
 }
 // Channel-local (across, height, along) to world, matching the water meshes.
 const world=(w,x,h,y,out)=>w.axis==='x'?out.set(w.x+y,h,-(w.y-x)):out.set(w.x+x,h,-(w.y+y));
 let seed=1;
 for(const w of waters){
  for(const side of [-1,1]){
   // Only where the bed really ends at a retaining wall.
   world(w,side*(w.width/2+.3),0,0,centre);if(onFloor(centre.x,-centre.z))continue;
   world(w,-side,0,0,normal);world(w,0,0,0,corner);normal.sub(corner).normalize();
   world(w,0,0,1,uAxis);uAxis.sub(corner).normalize();vAxis.set(0,1,0);
   const face=side*(w.width/2-WALL_HALF-.006),segments=Math.max(1,Math.round(w.depth/1.6)),length=w.depth/segments;
   for(let i=0;i<segments;i++){
    world(w,face,.31,-w.depth/2+(i+.5)*length,centre);
    decal(0,centre,turn.copy(uAxis).multiplyScalar(length/2).clone(),vAxis.clone().multiplyScalar(.31),normal,.3+.1*hash(seed++));counts.slime++;
   }
   for(const nozzle of channelNozzles(w)){
    if(nozzle.side!==side)continue;
    const tall=.78+hash(seed++)*.2;world(w,face-side*.002,nozzle.height-.1-tall/2,nozzle.y+(hash(seed++)-.5)*.05,centre);
    decal(1,centre,uAxis.clone().multiplyScalar(.2+hash(seed++)*.06),vAxis.clone().multiplyScalar(tall/2),normal,.85+.15*hash(seed++));counts.rust++;
   }
  }
  // Standing water on both banks, clear of the painted stripes and grates.
  for(const end of [-1,1])for(let i=0;i<2;i++){
   const x=(hash(seed++)-.5)*(w.width-2.2),y=end*(w.depth/2+1.25+hash(seed++)*.7),half=.34+hash(seed++)*.3;
   world(w,x,.006,y,centre);
   if(![[-1,-1],[1,-1],[1,1],[-1,1]].every(([a,b])=>onFloor(centre.x+a*half*1.1,-centre.z+b*half*1.1))||solid({x:centre.x,y:-centre.z},half))continue;
   const angle=hash(seed++)*Math.PI;uAxis.set(Math.cos(angle)*half*1.25,0,Math.sin(angle)*half*1.25);vAxis.set(-Math.sin(angle)*half*.8,0,Math.cos(angle)*half*.8);
   decal(3,centre,uAxis.clone(),vAxis.clone(),normal.set(0,1,0),1);counts.puddles++;
  }
 }
 // Limescale below the gallery main (x -2.65, crown height) wherever the west
 // wall of the six-metre gallery is really there.
 for(let y=17;y<=72;y+=2.75){
  const at=y+(hash(seed++)-.5)*1.2;if(onFloor(-3.35,at)||!onFloor(-2.7,at))continue;
  const tall=1.1+hash(seed++)*.9;centre.set(-3+WALL_HALF+.006,3.32-tall/2,-at);
  decal(2,centre,uAxis.set(0,0,-(.3+hash(seed++)*.25)).clone(),vAxis.set(0,tall/2,0).clone(),normal.set(1,0,0),.9);counts.scale++;
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));geometry.setIndex(indices);
 const atlas=dressingAtlas(),material=new THREE.MeshPhongMaterial({map:atlas,vertexColors:true,transparent:true,depthWrite:false,specular:0x232b28,shininess:22,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3});
 material.forceSinglePass=true;
 const mesh=new THREE.Mesh(geometry,material);mesh.name='Drain wet dressing';mesh.renderOrder=.4;mesh.matrixAutoUpdate=false;scene.add(mesh);
 return {mesh,stats:()=>({kind:'wet-dressing',...counts,decals:indices.length/6,draws:1,texture:[TILE*2,TILE*2]}),dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();atlas.dispose();}};
}
