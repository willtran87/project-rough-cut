import * as THREE from './vendor/three/three.module.js';
import {POT_BUNKERS,groundHeight} from './final-cut-arrival-layout.js';

// The championship fairway sweeps across the wide-open central expanse, then
// bends west of the low nursery swale into the 18th putting green.
export const FAIRWAY_PROFILE=[
 // Stays between the two start shelters (x -6.5 to 5.5, up to y 17.35) before it opens out.
 {y:4,x:-1,w:6},{y:17.5,x:-.5,w:10.5},{y:21,x:1,w:18},{y:26,x:5,w:24},
 {y:38,x:2,w:28},{y:50,x:-1,w:26},{y:58,x:3,w:26},
 // Bends west early enough to clear the Nursery Swale (x 2 to 14, y 68 to 80).
 {y:64,x:1,w:20},{y:67.5,x:-4.5,w:12.5},{y:80,x:-4,w:11.5},{y:84,x:0,w:13}
];
export const FINISH_GREEN={x:0,y:88,rx:8,ry:5,collar:1.15};
export function fairwaySection(y){
 if(y<4||y>84)return null;
 const i=FAIRWAY_PROFILE.findIndex(p=>p.y>=y),b=FAIRWAY_PROFILE[Math.max(1,i)],a=FAIRWAY_PROFILE[Math.max(0,i-1)];
 const t=(y-a.y)/(b.y-a.y),u=t*t*(3-2*t);
 return {x:a.x+(b.x-a.x)*u,w:a.w+(b.w-a.w)*u};
}

function split(poly,a,b){
 const inside=[],outside=[],side=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],d=side(p),e=side(q);
  (d>=0?inside:outside).push(p);
  if((d>=0)!==(e>=0)){const t=d/(d-e),hit=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];inside.push(hit);outside.push(hit);}
 }
 return {inside,outside};
}
function subtractConvex(poly,clip){
 const parts=[];let rest=poly;
 for(let i=0;i<clip.length&&rest.length>=3;i++){const s=split(rest,clip[i],clip[(i+1)%clip.length]);if(s.outside.length>=3)parts.push(s.outside);rest=s.inside;}
 return parts;
}

export function createFinalCutCourseContour(scene,grassMaterial){
 const positions=[],colors=[],smoothness=[],indices=[],g=FINISH_GREEN;
 const palette={outside:'#a6b294',fringe:'#b6c39f',stripeA:'#ced7b4',stripeB:'#bdcba5',green:'#d9dec0',sand:'#dfd2aa',sodWall:'#544c38',berm:'#c2cda2'};
 function polygon(points,name,smooth=0,heightFn=null){
  const color=new THREE.Color(palette[name]),base=positions.length/3;
  for(let i=0;i<points.length;i++){
   const p=points[i];
   positions.push(p[0],heightFn?heightFn(p):.006,-p[1]);colors.push(color.r,color.g,color.b);smoothness.push(smooth);
  }
  // Positive x/y winding produces upward normals after y becomes world -z.
  for(let i=1;i<points.length-1;i++)indices.push(base,base+i,base+i+1);
 }
 const ellipse=(cx,cy,rx,ry,n=64)=>Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n;return [cx+Math.cos(a)*rx,cy+Math.sin(a)*ry];});
 const outer=ellipse(g.x,g.y,g.rx+g.collar,g.ry+g.collar,64),inner=ellipse(g.x,g.y,g.rx,g.ry,64);
 const bunkerClips=POT_BUNKERS.map(b=>({b,clip:ellipse(b.x,b.y,b.rx*1.24,b.ry*1.24,24)}));
 function groundPatch(points,name,smooth){
  let parts=points.some(p=>p[1]>g.y-g.ry-g.collar)?subtractConvex(points,outer):[points];
  for(const {b,clip}of bunkerClips){
   // Compare extents, not corners: a bunker in the middle of a wide strip is far from every corner of it.
   const reachX=b.rx*1.4,reachY=b.ry*1.4;
   if(!parts.some(poly=>{const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);return Math.min(...xs)<b.x+reachX&&Math.max(...xs)>b.x-reachX&&Math.min(...ys)<b.y+reachY&&Math.max(...ys)>b.y-reachY;}))continue;
   parts=parts.flatMap(poly=>subtractConvex(poly,clip));
  }
  for(const part of parts)polygon(part,name,smooth);
 }
 for(let y=4;y<100;y+=2){
  const a=fairwaySection(y),b=fairwaySection(y+2);
  if(!a||!b){groundPatch([[-24,y],[24,y],[24,y+2],[-24,y+2]],'outside',0);continue;}
  const edges=p=>[-24,p.x-p.w/2-.65,p.x-p.w/2,p.x+p.w/2,p.x+p.w/2+.65,24],left=edges(a),right=edges(b);
  for(let k=0;k<5;k++)groundPatch([[left[k],y],[left[k+1],y],[right[k+1],y+2],[right[k],y+2]],k===2?(Math.floor(y/4)%2?'stripeA':'stripeB'):k===1||k===3?'fringe':'outside',k===2?.35:k===1||k===3?.15:0);
 }
 for(let i=0;i<64;i++){const n=(i+1)%64;polygon([outer[i],outer[n],inner[n],inner[i]],'fringe',.2);polygon([[g.x,g.y],inner[i],inner[n]],'green',.6);}
 const bunkerHeight=p=>{const h=groundHeight({x:p[0],y:p[1]});return Math.abs(h)<.006?.006:h;};
 for(const b of POT_BUNKERS){
  const rings=[.68,.84,.96,1.10,1.24].map(u=>ellipse(b.x,b.y,b.rx*u,b.ry*u,24));
  for(let i=0;i<24;i++){
   const n=(i+1)%24;
   polygon([[b.x,b.y],rings[0][i],rings[0][n]],'sand',-1,()=>-b.depth);
   polygon([rings[0][i],rings[1][i],rings[1][n],rings[0][n]],'sodWall',-.5,bunkerHeight);
   polygon([rings[1][i],rings[2][i],rings[2][n],rings[1][n]],'sodWall',-.5,bunkerHeight);
   polygon([rings[2][i],rings[3][i],rings[3][n],rings[2][n]],'berm',.1,bunkerHeight);
   polygon([rings[3][i],rings[4][i],rings[4][n],rings[3][n]],'fringe',.12,p=>i===n?0:Math.max(.006,groundHeight({x:p[0],y:p[1]})));
  }
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setAttribute('turfSmoothness',new THREE.Float32BufferAttribute(smoothness,1));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const material=new THREE.MeshLambertMaterial({map:grassMaterial.map,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 material.onBeforeCompile=shader=>{
  grassMaterial.onBeforeCompile(shader);
  shader.vertexShader='attribute float turfSmoothness; varying float vTurfSmoothness;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTurfSmoothness=turfSmoothness;');
  shader.fragmentShader='varying float vTurfSmoothness;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('diffuseColor*=courseTexel;',`{
   vec2 cXY=vec2(vFinalGround.x,-vFinalGround.z);
   if(vTurfSmoothness<-.75){
    // Pale raked sand: parallel furrows with a slight wander, a pixel grain
    // and a few scuffed footprints, so the floor reads as a bunker at night.
    float furrow=fract((cXY.y*.92+cXY.x*.38+.16*sin(cXY.x*1.7))*4.6);
    float rake=.80+.20*smoothstep(.12,.34,furrow)*(1.0-smoothstep(.72,.94,furrow));
    float grain=.92+.14*fract(sin(dot(floor(cXY*24.),vec2(12.9898,78.233)))*43758.5453);
    vec2 stepCell=floor(cXY*1.6);float stepSeed=fract(sin(dot(stepCell,vec2(71.7,193.3)))*9173.3);
    float scuff=stepSeed>.82?1.0-smoothstep(.10,.20,length((fract(cXY*1.6)-vec2(.3+.4*fract(stepSeed*13.1),.3+.4*fract(stepSeed*29.7)))*vec2(1.7,.9))):0.0;
    diffuseColor*=vec4(vec3(1.50,1.36,1.0)*rake*grain*(1.0-.22*scuff),1.0);
   }else if(vTurfSmoothness<-.25){
    // Revetted sod face: dark stacked turf below a sun-bleached, sand-splashed lip.
    float layer=fract(vFinalGround.y*6.4+.42*sin(cXY.x*2.9+cXY.y*2.1)+.2*sin(cXY.x*7.3-cXY.y*5.1)),strata=smoothstep(.10,.22,layer)*(1.0-smoothstep(.86,.98,layer));
    float lip=smoothstep(-.17,-.03,vFinalGround.y);
    float lipGrain=.88+.24*fract(sin(dot(floor(cXY*18.),vec2(27.1,113.7)))*43758.5453);
    float blown=1.0-smoothstep(-.93,-.52+.14*sin(cXY.x*2.3+cXY.y*1.7),vFinalGround.y);
    vec3 sod=mix(vec3(.66,.58,.37),vec3(1.12,1.0,.68)*lipGrain,strata);
    sod=mix(sod,vec3(1.30,1.18,.86)*lipGrain,blown*.85);
    diffuseColor*=vec4(mix(sod,vec3(1.05,.98,.70)*lipGrain,lip*lip),1.0);
   }else{
    // World-space championship mowing-stripe bands & cross-cut roller nap.
    float bend=sin(clamp((cXY.y-4.0)/80.0,0.0,1.0)*3.14159)*5.5;
    float passBand=.5+.5*cos((cXY.x-bend)*1.82);
    float crossBand=.5+.5*cos(cXY.y*.98);
    float putts=.5+.5*cos((cXY.x*.92+cXY.y*.39)*2.65);
    float stripeMix=mix(smoothstep(.28,.72,passBand)*.09+smoothstep(.3,.7,crossBand)*.055,smoothstep(.25,.75,putts)*.10,smoothstep(.38,.58,vTurfSmoothness));
    vec4 mowedTexel=mix(courseTexel,vec4(.13,.17,.065,1.0),vTurfSmoothness*.22);
    mowedTexel.rgb*=1.0+(stripeMix-.065)*clamp(vTurfSmoothness*2.4,0.0,1.0);
    diffuseColor*=mowedTexel;
    // Bunker shoulder: sand thrown out by years of recovery shots bleaches the
    // raised rim, so the hazard is outlined pale rather than by a dark band.
    float rimBand=1.0-smoothstep(.02,.045,abs(vTurfSmoothness-.1));
    if(rimBand>.0){
     float splash=.80+.4*fract(sin(dot(floor(cXY*14.),vec2(41.7,97.3)))*43758.5453);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(3.3,2.9,2.0)*splash,rimBand*smoothstep(.0,.07,vFinalGround.y));
    }
   }
  }`);
  // Match the surrounding turf's color correction: vertex tint must enter
  // before that correction, just as the original material's diffuse tint does.
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','').replace('diffuseColor.rgb=pow','#include <color_fragment>\ndiffuseColor.rgb=pow');
 };
 material.customProgramCacheKey=()=> 'final-cut-authored-course-contour-6';
 const mesh=new THREE.Mesh(geometry,material);mesh.name='ChampionshipCourseContour';mesh.receiveShadow=true;scene.add(mesh);
 return {mesh,stats:()=>({triangles:indices.length/3,materials:1,profile:FAIRWAY_PROFILE,green:FINISH_GREEN}),dispose(){scene.remove(mesh);geometry.dispose();material.dispose();}};
}
