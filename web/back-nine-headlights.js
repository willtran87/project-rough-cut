import * as THREE from './vendor/three/three.module.js';
import {compactVisibleIndices} from './visible-indices.js';

// The turf's moonlight floor keeps its authored blades readable at night.
// Add the actual (shadowed) headlight contribution above that floor, instead
// of letting max(outgoingLight, floor) erase a lamp until it exceeds moonlight.
export function finishHeadlightGround(material,optimize=false){
 if(!material.isMeshLambertMaterial)return;
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  if(optimize){
   // All Back Nine spots have finite reach and inverse-square falloff. Reject
   // a fragment by squared range/cone before normalization. Inside the cone,
   // reuse one inverse length for direction, angle and attenuation.
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin).replace('getSpotLightInfo( spotLight, geometryPosition, directLight );',`
   {
    vec3 lampDelta=spotLight.position-geometryPosition;
    float lampD2=dot(lampDelta,lampDelta),lampAxis=dot(lampDelta,spotLight.direction);
    float lampRange2=spotLight.distance*spotLight.distance;
    directLight.visible=false;directLight.color=vec3(0.0);directLight.direction=vec3(0.0);
    if(spotLight.color!=vec3(0.0) && lampD2<lampRange2 && lampAxis>0.0 && lampAxis*lampAxis>lampD2*spotLight.coneCos*spotLight.coneCos){
     float lampInverse=inversesqrt(max(.000001,lampD2));
     float lampCone=smoothstep(spotLight.coneCos,spotLight.penumbraCos,lampAxis*lampInverse);
     float lampEdge=1.0-lampD2*lampD2/(lampRange2*lampRange2);
     directLight.direction=lampDelta*lampInverse;
     directLight.color=spotLight.color*(lampCone*lampEdge*lampEdge/max(.01,lampD2));
     directLight.visible=any(notEqual(directLight.color,vec3(0.0)));
    }
   }
   `).replace('( directLight.visible && receiveShadow ) ? getShadow','( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ) ? getShadow');
  }
  const floor='outgoingLight=max(outgoingLight,diffuseColor.rgb*vec3(.34,.40,.43));';
  if(!shader.fragmentShader.includes(floor))return;
  let source=shader.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin);
  const start=source.indexOf('SpotLight spotLight;'),end=source.indexOf('#if ( NUM_SUN_LIGHTS',start);
  if(start<0||end<0)throw Error('Unsupported headlight ground shader');
  const spot=source.slice(start,end).replace('SpotLight spotLight;','SpotLight spotLight;\nbackNineHeadlightDiffuse=reflectedLight.directDiffuse;').replace('#pragma unroll_loop_end','#pragma unroll_loop_end\nbackNineHeadlightDiffuse=reflectedLight.directDiffuse-backNineHeadlightDiffuse;');
  source=source.slice(0,start)+spot+source.slice(end);
  shader.fragmentShader=source.replace('vec3 geometryPosition =','vec3 backNineHeadlightDiffuse=vec3(0.0);\nvec3 geometryPosition =').replace(floor,'outgoingLight=max(outgoingLight-backNineHeadlightDiffuse,diffuseColor.rgb*vec3(.34,.40,.43))+backNineHeadlightDiffuse;');
 };
 material.customProgramCacheKey=()=>key+'-headlight-ground-v1'+(optimize?'-finite-spots-v2':'');
}

function createCartDrizzleConesGeometry(){
 const positions=[],colors=[],indices=[];
 // Twin bumper lamp housings sit at x = ±0.48, y = 0.815, z = -1.485 in cart.body space.
 // Two concentric soft open shells per housing connect the lenses to the forward beam pool.
 const radial=16,axial=10,shells=[[0.048,0.27,2.85,0.068],[0.088,0.52,3.30,0.042]];
 let vertexOffset=0;
 for(const side of [-1,1])for(const [r0,r1,len,peak]of shells){
  const lx=side*0.48,ly=0.815,lz=-1.485,drop=0.054;
  for(let j=0;j<=axial;j++){
   const t=j/axial,z=lz-t*len,y=ly-t*len*drop,r=r0+(r1-r0)*Math.pow(t,0.92);
   // Smooth ramp out of the lamp bezel and soft cubic fade into the drizzle ahead.
   const entry=t<0.12?t/0.12*(2-t/0.12):1;
   const fade=entry*Math.pow(1-t,2.35)*peak;
   for(let i=0;i<=radial;i++){
    const a=i/radial*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
    // Slightly flatten bottom near turf and soften upper scatter crown.
    const ry=r*(sa>0?0.88:0.78);
    positions.push(lx+ca*r,y+sa*ry,z);
    const crownFade=0.82+0.18*(0.5-0.5*sa);
    const w=fade*crownFade;
    colors.push(w*0.95,w*0.92,w*0.76);
    if(j<axial&&i<radial){
     const a0=vertexOffset+j*(radial+1)+i,b0=a0+radial+1;
     indices.push(a0,b0,a0+1,b0,b0+1,a0+1);
    }
   }
  }
  vertexOffset+=(axial+1)*(radial+1);
 }
 // Tail lamps, the dash binnacle and a low red pool behind the cart share this
 // additive batch: small soft shells and one feathered ground fan, no new draw.
 const shell=(x,y,z,rx,ry,rz,r,g,b)=>{
  const base=positions.length/3;positions.push(x,y,z);colors.push(r,g,b);
  for(let ring=1;ring<=2;ring++)for(let i=0;i<10;i++){const a=i/10*Math.PI*2;positions.push(x+Math.cos(a)*rx*ring*.5,y+Math.sin(a)*ry*ring*.5,z+(ring-1)*rz);const k=ring===1?.42:0;colors.push(r*k,g*k,b*k);}
  for(let i=0;i<10;i++){const a=base+1+i,c=base+1+(i+1)%10;indices.push(base,a,c,a,a+10,c,c,a+10,c+10);}
 };
 for(const side of [-1,1])shell(side*.62,.82,1.47,.34,.26,.05,.30,.035,.018);
 shell(-.36,1.09,-.42,.5,.3,.06,.085,.075,.045);
 {const base=positions.length/3;positions.push(0,.035,1.9);colors.push(.055,.006,.003);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;positions.push(Math.cos(a)*1.25,.035,1.9+Math.sin(a)*.95);colors.push(0,0,0);}
  for(let i=0;i<12;i++)indices.push(base,base+1+i,base+1+(i+1)%12);}
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.setIndex(indices);
 g.computeBoundingSphere();
 return g;
}

// One broad source represents each pair of closely spaced vehicle lamps.
// It is attached at the midpoint of the actual lenses, in body coordinates.
// The red roof beacon remains a separate, omnidirectional warning source.
// A single soft shaft from the clipped work light, visible in the drizzle.
function createTorchBeamGeometry(){
 const positions=[],colors=[],indices=[],radial=14,axial=9,shells=[[.04,.5,1,.03],[.06,.8,1,.014]];let offset=0;
 for(const [r0,r1,len,peak]of shells){
  for(let j=0;j<=axial;j++){
   const t=j/axial,r=r0+(r1-r0)*Math.pow(t,.95),entry=t<.2?t/.2:1,fade=entry*entry*Math.pow(1-t,1.25)*peak;
   for(let i=0;i<=radial;i++){
    const a=i/radial*Math.PI*2;positions.push(Math.cos(a)*r,Math.sin(a)*r,-t*len);colors.push(fade*.96,fade*.90,fade*.70);
    if(j<axial&&i<radial){const a0=offset+j*(radial+1)+i,b0=a0+radial+1;indices.push(a0,b0,a0+1,b0,b0+1,a0+1);}
   }
  }
  offset+=(axial+1)*(radial+1);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeBoundingSphere();return g;
}

export function createBackNineHeadlights(scene,cover,{software=false}={}){
 const player=new THREE.SpotLight(0xe4dfb9,85,27,.58,.6,2);
 const mower=new THREE.SpotLight(0xffbd72,125,32,.55,.6,2);
 player.name='PlayerHeadlight';mower.name='MowerHeadlight';
 scene.add(player,player.target,mower,mower.target);
 const shadows=[createLampShadow(scene,player,cover,30),createLampShadow(scene,mower,cover,31)];
 const torch=new THREE.Group(),torchGeometry=new THREE.BoxGeometry(1,1,1);
 let effectsEnabled=!software;
 const drizzleGeometry=software?null:createCartDrizzleConesGeometry();
 const drizzleMaterial=software?null:new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
 const drizzleCones=software?null:new THREE.Mesh(drizzleGeometry,drizzleMaterial);
 if(drizzleCones){
  drizzleCones.name='CartHeadlightCones';
  drizzleCones.matrixAutoUpdate=false;
  drizzleCones.castShadow=false;
  drizzleCones.receiveShadow=false;
  drizzleCones.renderOrder=5;
  scene.add(drizzleCones);
 }
 const torchBeamGeometry=software?null:createTorchBeamGeometry(),torchBeam=software?null:new THREE.Mesh(torchBeamGeometry,drizzleMaterial);
 if(torchBeam){torchBeam.name='RunnerTorchBeam';torchBeam.matrixAutoUpdate=false;torchBeam.castShadow=false;torchBeam.receiveShadow=false;torchBeam.renderOrder=5;torchBeam.visible=false;torchBeam.frustumCulled=false;scene.add(torchBeam);}
 const offset=new THREE.Vector3(),aim=new THREE.Vector3(),beamUp=new THREE.Vector3(0,1,0),beamQuat=new THREE.Quaternion(),beamScale=new THREE.Vector3(1,1,1),beamLook=new THREE.Matrix4(),beamFrom=new THREE.Vector3(),beamTo=new THREE.Vector3();
 function attach(light,body,height,front,reach,across=0,drop=.85){
  body.updateWorldMatrix(true,false);
  light.position.copy(offset.set(across,height,-front).applyMatrix4(body.matrixWorld));
  light.target.position.copy(aim.set(across,height-drop,-front-reach).applyMatrix4(body.matrixWorld));
 }
 function update(run,cart,joe,runner){
  if(run.foot){
   // Stay with the body during a rear glance; the beam must not sweep through
   // the character simply because the chase camera looks over a shoulder.
   // Aim the work light at the ground a few strides ahead: a soft-edged
   // pool with the beam's upper half still reaching whatever stands beyond.
   // The lit pool is cast from above the clipped lamp so it lands as a
   // round, soft-edged pool a few strides ahead rather than a grazing smear;
   // the visible cone still leaves the lamp itself.
   attach(player,torch,2.9,.5,11,-.18,4.6);
   player.intensity=620;player.distance=22;player.angle=.36;player.penumbra=.7;
   beamFrom.set(-.18,1.28,-.3).applyMatrix4(torch.matrixWorld);beamTo.set(-.18,.55,-3.4).applyMatrix4(torch.matrixWorld);
  }else{attach(player,cart.body,.83,1.49,17);player.intensity=85;player.distance=27;player.angle=.58;player.penumbra=.6;}
  if(torchBeam){
   const lit=!!run.foot&&!run.death&&effectsEnabled;torchBeam.visible=lit;
   if(lit){beamLook.lookAt(beamFrom,beamTo,beamUp);beamQuat.setFromRotationMatrix(beamLook);beamScale.z=beamFrom.distanceTo(beamTo);torchBeam.matrix.compose(beamFrom,beamQuat,beamScale);torchBeam.matrixWorldNeedsUpdate=true;}
  }
  if(drizzleCones){
   const intact=!run.foot&&(run.cart?.health??100)>0&&effectsEnabled&&player.intensity>0;
   drizzleCones.visible=intact;
   if(intact){cart.body.updateWorldMatrix(true,false);drizzleCones.matrix.copy(cart.body.matrixWorld);drizzleCones.matrixWorldNeedsUpdate=true;}
  }
  attach(mower,joe.body,1.15,1.94,21);
  // Keep the emitter/light inventory fixed across ejection, pause and retry.
  // A distant mower contributes zero; don't draw its shadow until nearby.
  const actor=run.foot||run.cart,gap=Math.hypot(actor.x-run.joe.x,actor.y-run.joe.y);
  mower.intensity=125*Math.max(0,Math.min(1,(72-gap)/18));
  player.updateMatrixWorld();player.target.updateMatrixWorld();mower.updateMatrixWorld();mower.target.updateMatrixWorld();
  shadows.forEach(s=>s.update(run.time));
 }
 return {player,mower,update,setEffects(enabled){effectsEnabled=!software&&!!enabled;if(drizzleCones&&!effectsEnabled)drizzleCones.visible=false;if(torchBeam&&!effectsEnabled)torchBeam.visible=false;},mountRunner(runner,materials){
  // A clipped work light makes the on-foot source visible. Reuse the scene's
  // painted metal, rubber and lamp materials; create it before preparation.
  for(const [m,x,y,z,sx,sy,sz]of [[materials.rubber,-.18,1.28,-.18,.105,.17,.025],[materials.iron,-.18,1.28,-.21,.085,.115,.065],[materials.lamp,-.18,1.28,-.245,.06,.065,.009]]){
   const mesh=new THREE.Mesh(torchGeometry,m);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);torch.add(mesh);
  }
  torch.name='RunnerWorkLight';runner.attachUpperBody(torch);
 },addCaster(object){shadows.forEach(s=>s.addCaster(object));},warm(renderer,camera){shadows.forEach(s=>s.warm(renderer,camera));},stats:()=>({player:describe(player),mower:describe(mower),shadows:shadows.map(s=>s.stats())}),dispose(){shadows.forEach(s=>s.dispose());if(drizzleCones){drizzleCones.removeFromParent();drizzleGeometry.dispose();drizzleMaterial.dispose();}if(torchBeam){torchBeam.removeFromParent();torchBeamGeometry.dispose();}torch.removeFromParent();torchGeometry.dispose();scene.remove(player,player.target,mower,mower.target);}};
}
function describe(light){return {position:light.position.toArray(),target:light.target.position.toArray(),intensity:light.intensity,range:light.distance,angle:light.angle,penumbra:light.penumbra};}

export function createLampShadow(scene,light,cover,layer){
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',cover.position);
 geometry.setIndex(new THREE.BufferAttribute(cover.indices.slice(),1).setUsage(THREE.DynamicDrawUsage));
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),mesh=new THREE.Mesh(geometry,material);
 mesh.name='HeadlightCover';mesh.layers.set(layer);mesh.castShadow=true;mesh.frustumCulled=false;scene.add(mesh);
 const parts=cover.parts.map(p=>({...p,visible:true,drawOffset:p.offset})),moving=[];
 const previous=new THREE.Matrix4(),lastPosition=new THREE.Vector3(Infinity,0,0),lastTarget=new THREE.Vector3(Infinity,0,0);
 let lastTime=-Infinity,updates=0,uploaded=0,active=false;
 light.castShadow=true;light.shadow.mapSize.set(256,256);light.shadow.camera.near=.12;light.shadow.camera.layers.set(layer);
 light.shadow.bias=-.00015;light.shadow.normalBias=.025;light.shadow.autoUpdate=false;light.shadow.needsUpdate=true;
 function update(time){
  if(light.intensity<=0){active=false;light.shadow.needsUpdate=false;return;}
  let moved=false;
  for(const c of moving){c.object.updateWorldMatrix(true,false);if(!c.matrix.equals(c.object.matrixWorld)){c.matrix.copy(c.object.matrixWorld);moved=true;}}
  // Include orientation, cone/range and moving doors. Sub-texel hysteresis
  // skips 1mm idle breathing/spring residuals while same-tick poses refresh immediately.
  light.shadow.updateMatrices(light);
  const camera=light.shadow.camera;
  const poseMoved=time===lastTime?(!lastPosition.equals(light.position)||!lastTarget.equals(light.target.position)):(lastPosition.distanceToSquared(light.position)>4e-4||lastTarget.distanceToSquared(light.target.position)>2.5e-3);
  if(!active||moved||time<lastTime||poseMoved||!previous.equals(camera.projectionMatrix)){
   const frustum=light.shadow.getFrustum();
   for(const p of parts)p.visible=p.bounds.distanceToPoint(light.position)<=light.distance+.05&&frustum.intersectsBox(p.bounds);
   uploaded+=compactVisibleIndices(geometry,parts,cover.indices);
   light.shadow.needsUpdate=true;updates++;active=true;lastPosition.copy(light.position);lastTarget.copy(light.target.position);previous.copy(camera.projectionMatrix);
  }
  lastTime=time;
 }
 function warm(renderer,camera){
  const viewport=renderer.getViewport(new THREE.Vector4()),scissor=renderer.getScissor(new THREE.Vector4()),test=renderer.getScissorTest(),saved=[],savedInt=light.intensity;
  for(const c of moving)c.object.traverse(o=>{if(o.isMesh){saved.push([o,o.frustumCulled]);o.frustumCulled=false;}});
  try{renderer.setViewport(0,0,1,1);renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);if(light.intensity<=0)light.intensity=1;light.shadow.needsUpdate=true;renderer.render(scene,camera);}
  finally{light.intensity=savedInt;for(const [o,culled]of saved)o.frustumCulled=culled;active=false;lastPosition.set(Infinity,0,0);renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(test);}
 }
 return {update,warm,addCaster(object){object.traverse(o=>{if(o.isMesh){o.layers.enable(layer);o.castShadow=true;}});moving.push({object,matrix:new THREE.Matrix4()});},stats:()=>({updates,submittedTriangles:geometry.drawRange.count/3,indexValuesUploaded:uploaded,size:256}),dispose(){for(const c of moving)c.object.traverse(o=>o.layers.disable(layer));mesh.removeFromParent();geometry.dispose();material.dispose();light.shadow.dispose();}};
}
