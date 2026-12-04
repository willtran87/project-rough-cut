import * as THREE from './vendor/three/three.module.js';
import {BREAKABLES,REFUGES} from './final-cut-course.js';
import {FAIRWAY_HYDRANTS} from './final-cut-basin-layout.js';
import {FLOOD_MASTS} from './final-cut-atmosphere.js';

// Long floodlight shadows, painted. The tournament floods are unlit staging
// (shafts and pools), so nothing they "light" can cast. Each large prop gets
// one or two soft ground quads thrown directly away from the mast banks that
// reach it, lengthened by the real mast height, fading with that bank's level
// and with the course wash. One draw, fixed geometry, no real lights, no
// collision, no change to cover or sight. Breakables drop their shadow the
// frame they are wrecked.
const MAST_HEIGHT=10.26,MAX_LENGTH=13,REACH=27;

export function createFinalCutFloodShadows(scene){
 const position=[],uv=[],gain=[],index=[];
 const props=[
  ...BREAKABLES.map((b,i)=>({x:b.x,y:b.y,w:b.w,d:b.d,h:b.h,slot:i})),
  ...FAIRWAY_HYDRANTS.map(b=>({x:b.valve.x,y:b.valve.y,w:.42,d:.42,h:1.25,slot:-1})),
  ...REFUGES.map(s=>({x:s.x,y:s.y,w:s.w+.9,d:s.d+.95,h:3.3,slot:-1})),
 ];
 let quads=0;
 for(const p of props){
  const lit=FLOOD_MASTS.map((m,bank)=>({m,bank,spill:Math.hypot(p.x-m.aim.x,p.y-m.aim.y)})).filter(l=>l.spill<REACH).sort((a,b)=>a.spill-b.spill).slice(0,2);
  lit.forEach(({m,bank,spill},order)=>{
   const dx=p.x-m.x,dy=p.y-m.y,dist=Math.max(1,Math.hypot(dx,dy)),ux=dx/dist,uy=dy/dist,px=-uy,py=ux;
   const half=(Math.abs(p.w*px)+Math.abs(p.d*py))/2,length=Math.min(MAX_LENGTH,p.h*dist/(MAST_HEIGHT-p.h));
   const fall=1-spill/REACH,alpha=(order?.26:.56)*Math.min(1,.35+fall*fall*1.2),first=position.length/3,spread=half*(1+length*.05)+length*.035;
   for(const [a,b]of [[-1,0],[1,0],[1,1],[-1,1]]){
    const wide=b?spread:half,along=b?length:-Math.min(p.w,p.d)*.25;
    position.push(p.x+ux*along+px*a*wide,.062,-(p.y+uy*along+py*a*wide));uv.push(a,b);gain.push(alpha,bank,p.slot);
   }
   index.push(first,first+2,first+1,first,first+3,first+2);quads++;
  });
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setAttribute('gain',new THREE.Float32BufferAttribute(gain,3));geometry.setIndex(index);
 const alive=new Float32Array(Math.max(1,BREAKABLES.length)).fill(1);
 const uniforms={wash:{value:0},banks:{value:new THREE.Vector4(1,1,1,1)},alive:{value:alive}};
 const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:`attribute vec3 gain;uniform float wash;uniform vec4 banks;uniform float alive[${alive.length}];varying vec2 vUv;varying float vShade;
   void main(){
    float bank=dot(banks,step(abs(vec4(0.,1.,2.,3.)-gain.y),vec4(.5)));
    float standing=gain.z<-.5?1.:alive[int(gain.z+.5)];
    vUv=uv;vShade=gain.x*wash*bank*standing;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 vUv;varying float vShade;
   void main(){
    // Crisp at the foot, widening into penumbra and thinning with distance.
    float edge=1.-smoothstep(mix(.82,.30,vUv.y),1.,abs(vUv.x));
    float along=(1.-vUv.y*vUv.y)*smoothstep(0.,.03,vUv.y+.02);
    float a=vShade*edge*along;
    if(a<.004)discard;
    gl_FragColor=vec4(.0,.012,.018,a);
   }`});
 const mesh=new THREE.Mesh(geometry,material);mesh.name='FinalCutFloodShadows';mesh.frustumCulled=false;mesh.renderOrder=4;mesh.matrixAutoUpdate=false;scene.add(mesh);
 let lastMask=-1;
 return {mesh,
  update(courseWash,bankLevels,brokenMask){
   uniforms.wash.value=courseWash;
   if(bankLevels)uniforms.banks.value.fromArray(bankLevels);else uniforms.banks.value.set(1,1,1,1);
   if(brokenMask!==lastMask){lastMask=brokenMask;for(let k=0;k<alive.length;k++)alive[k]=(brokenMask&(1<<k))?0:1;}
  },
  stats:()=>({quads,props:props.length,draws:1}),
  dispose(){scene.remove(mesh);geometry.dispose();material.dispose();}};
}
