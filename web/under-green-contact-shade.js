import * as THREE from './vendor/three/three.module.js';
import {onFloor,OBSTACLES} from './under-green-course.js';
import {keeperWallPieces} from './under-green-keeper-layout.js';
import {mergeIndexedGeometries} from './indexed-geometry.js';
import {createCourseBatchCulling} from './course-batch-culling.js';
import {GALLERY_RENDER_PATCHES,renderContour} from './under-green-gallery-render.js';
import {galleryWallFinishHeight} from './under-green-gallery-roof.js';
// Surviving lime render stands 126 mm proud of the wall line. A root ribbon at
// the bare-masonry 111.5 mm would sit inside the coat, so it moves to its face.
const coats=GALLERY_RENDER_PATCHES.map(p=>({boundary:p.boundary,side:p.side,outline:renderContour(p.points,p.seed).map(([u,h])=>[u,galleryWallFinishHeight(h)]),holes:p.holes.map(([u,h,rx,ry])=>Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2,r=.79+.13*Math.sin(i*2.3+p.seed)+.08*Math.cos(i*3.1);return [u+Math.cos(a)*rx*r,galleryWallFinishHeight(h+Math.sin(a)*ry*r)];}))}));
const insidePolygon=(poly,u,h)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [ui,hi]=poly[i],[uj,hj]=poly[j];if((hi>h)!==(hj>h)&&u<(uj-ui)*(h-hi)/(hj-hi)+ui)c=!c;}return c;};
const coated=(wall,p)=>wall.vertical&&coats.some(c=>Math.abs(c.boundary-wall.boundary)<.02&&c.side===wall.side&&insidePolygon(c.outline,p.along,p.height)&&!c.holes.some(hole=>insidePolygon(hole,p.along,p.height)));

// Small surface-bound occlusion masks, not projected actor shadows. Alpha is
// carried by vertices: no textures, screen-space halos or light shader work.
export function featheredContactGeometry(segments=24){
 const positions=[0,0,0],colors=[1,1,1,1],indices=[];
 const rings=[[.38,.72],[.72,.22],[1,0]];
 for(const [radius,alpha]of rings)for(let i=0;i<segments;i++){
  const a=i/segments*Math.PI*2;positions.push(Math.cos(a)*radius,Math.sin(a)*radius,0);colors.push(1,1,1,alpha);
 }
 for(let i=0;i<segments;i++){const j=(i+1)%segments;indices.push(0,1+i,1+j);}
 for(let ring=0;ring<2;ring++)for(let i=0;i<segments;i++){const a=1+ring*segments+i,b=1+ring*segments+(i+1)%segments,c=a+segments,d=b+segments;indices.push(a,c,b,b,c,d);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));g.setIndex(indices);g.computeVertexNormals();return g;
}
export function contactShadeMaterial(opacity=.35){return new THREE.MeshBasicMaterial({color:0x000000,vertexColors:true,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});}

export function createDrainContactShade({scene,layout,software=false}){
 const floorParts=[],rootParts=[],rootPositions=[],rootColors=[],rootIndices=[],receivers=new Map();let wallSeams=0,rootStrips=0,rejectedRootQuads=0,machineContacts=0,meshes=[],enabled=true;
 // Keep the two original transparent batches and their sorting centers. Only
 // compact whole off-screen pieces, preserving all retained triangle order.
 // Native rendering keeps its original immutable buffers.
 let culling=software?createCourseBatchCulling():null;
 const key=(vertical,boundary)=>`${vertical}:${boundary.toFixed(3)}`;
 for(const w of layout.walls){
  const vertical=w.w<w.d,boundary=vertical?w.x:w.y,k=key(vertical,boundary),side=vertical?(onFloor(w.x+.3,w.y)?1:-1):(onFloor(w.x,w.y+.3)?1:-1);
  if(!receivers.has(k))receivers.set(k,[]);
  for(const p of keeperWallPieces(w,w.covered?4.2:1.8))receivers.get(k).push({lo:(vertical?p.y:p.x)-(vertical?p.d:p.w)/2,hi:(vertical?p.y:p.x)+(vertical?p.d:p.w)/2,bottom:p.base,top:p.base+p.height});
  // A narrow soft seam lies on the floor inside the real wall face. Most of
  // the strongest part is naturally covered by the physical mud bank.
  const along=vertical?w.y:w.x,length=vertical?w.d:w.w,positions=[],colors=[],indices=[];
  for(const end of [-1,1])for(const [offset,alpha]of [[.112,.52],[.18,.24],[.31,0]]){
   const t=along+end*length/2;positions.push(vertical?boundary+side*offset:t,.003,-(vertical?t:boundary+side*offset));colors.push(1,1,1,alpha);
  }
  indices.push(0,3,1,1,3,4,1,4,2,2,4,5);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));g.setIndex(indices);g.computeVertexNormals();floorParts.push(g);wallSeams++;
 }
 function floorContact(x,y,width,depth,opacity=.8){
  const g=featheredContactGeometry();g.scale(width/2,depth/2,1);g.rotateX(-Math.PI/2);g.translate(x,.004,-y);
  const c=g.attributes.color;for(let i=0;i<c.count;i++)c.setW(i,c.getW(i)*opacity);floorParts.push(g);machineContacts++;
 }
 // Machine skids, cabinet feet and the actual root-pillar footprint.
 const pump=OBSTACLES.find(o=>o.id==='pump-machine');for(const side of [-1,1])floorContact(pump.x+side*.71,pump.y,.48,3.08,.9);
 for(const id of ['pump-control','record-stand','sluice-console','root-pillar','bunker-buttress','pump-buttress','range-island']){
  const o=OBSTACLES.find(v=>v.id===id);floorContact(o.x,o.y,o.w+.28,o.d+.28,id==='root-pillar'?.7:.85);
 }
 function root(curve,radius,wall,{taper=.83,widthAt=null,alphaAt=null}={}){
  if(!wall||radius<.035||!Number.isFinite(wall.boundary)||!wall.side)return;
  const surfaces=receivers.get(key(wall.vertical,wall.boundary));if(!surfaces)return;
  const steps=Math.max(6,Math.min(48,Math.ceil(curve.getLength()/.18))),rows=[];
  const projected=(point)=>new THREE.Vector2(wall.vertical?-point.z:point.x,point.y);
  for(let i=0;i<=steps;i++){
   const t=i/steps,p=projected(curve.getPointAt(t)),tangent=projected(curve.getPointAt(Math.min(1,t+.003))).sub(projected(curve.getPointAt(Math.max(0,t-.003)))).normalize(),normal=new THREE.Vector2(-tangent.y,tangent.x);
   const knot=Math.exp(-(((t-.32)/.09)**2))*.16+Math.exp(-(((t-.71)/.065)**2))*.10,width=(widthAt?widthAt(t):radius*(1-t*taper)*(.84+knot+Math.sin(t*19+radius*50)*.06))*1.13;
   rows.push([-1,-.63,0,.63,1].map((n,j)=>{const q=p.clone().addScaledVector(normal,n*width);return {along:q.x,height:q.y,alpha:[0,.22,.34,.22,0][j]*Math.min(1,t*24,(1-t)*24)*(alphaAt?alphaAt(t):1)};}));
  }
  const firstIndex=rootIndices.length,firstPosition=rootPositions.length;
  const supported=p=>surfaces.some(s=>p.along>=s.lo&&p.along<=s.hi&&p.height>=s.bottom+.003&&p.height<=s.top-.003);
  for(let i=0;i<steps;i++)for(let j=0;j<4;j++){
   const quad=[rows[i][j],rows[i+1][j],rows[i][j+1],rows[i+1][j+1]];
   if(!quad.every(supported)){rejectedRootQuads++;continue;}
   const start=rootPositions.length/3;
   for(const p of quad){const face=wall.boundary+wall.side*(coated(wall,p)?.1275:.1115);rootPositions.push(wall.vertical?face:p.along,p.height,-(wall.vertical?p.along:face));rootColors.push(1,1,1,p.alpha);}
   rootIndices.push(start,start+1,start+2,start+2,start+1,start+3);
  }
  if(culling&&rootIndices.length>firstIndex){
   const bounds=new THREE.Box3(),point=new THREE.Vector3();
   for(let i=firstPosition;i<rootPositions.length;i+=3)bounds.expandByPoint(point.fromArray(rootPositions,i));
   // Registration needs only each piece's bounds and contiguous index count.
   // The culler's padding also covers conversion to Float32 vertex storage.
   rootParts.push({boundingBox:bounds,index:{count:rootIndices.length-firstIndex},computeBoundingBox(){}});
  }
  rootStrips++;
 }
 function finish(){
  const ground=mergeIndexedGeometries(floorParts);
  const roots=new THREE.BufferGeometry();roots.setAttribute('position',new THREE.Float32BufferAttribute(rootPositions,3));roots.setAttribute('color',new THREE.Float32BufferAttribute(rootColors,4));roots.setIndex(rootIndices);roots.computeVertexNormals();
  meshes=[ground,roots].map((g,i)=>{const m=new THREE.Mesh(g,contactShadeMaterial(i?.9:.65));m.name=i?'Root masonry contact shade':'Wall and machinery contact shade';m.renderOrder=-3;scene.add(m);return m;});
  if(culling){for(const m of meshes)m.geometry.computeBoundingBox();culling.register(meshes[0],floorParts);culling.register(meshes[1],rootParts);}
  floorParts.forEach(g=>g.dispose());floorParts.length=rootParts.length=0;
  rootPositions.length=rootColors.length=rootIndices.length=0;receivers.clear();
 }
 return {root,finish,update(camera){if(enabled)culling?.update(camera);},setEnabled(value){const next=!!value;if(next===enabled)return;if(next)culling?.restore();enabled=next;meshes.forEach(m=>m.visible=enabled);},stats:()=>({wallSeams,rootStrips,rejectedRootQuads,machineContacts,draws:meshes.length,triangles:meshes.reduce((n,m)=>n+m.geometry.index.count/3,0),submittedTriangles:meshes.reduce((n,m)=>n+(m.visible?Math.min(m.geometry.index.count,m.geometry.drawRange.count)/3:0),0),culling:culling?.stats()||null,worldAnchored:true}),dispose(){meshes.forEach(m=>{m.removeFromParent();m.geometry.dispose();m.material.dispose();});meshes=[];culling=null;}};
}
