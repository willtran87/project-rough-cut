import * as THREE from './vendor/three/three.module.js';
import {COURSE_MOON_OFFSET} from './course-moon-direction.js';

// A moonlit edge for the night course. The moon hangs ahead of the walker, so
// plain diffuse light leaves every surface that faces the eye in shadow and
// hedge, turf and tree merge into one dark mass. This adds the sheen such a
// low back light really gives: surfaces seen at a glancing angle that also
// lean toward the moon pick up a cool edge. It follows the moon's own colour
// and strength (cloud cover, nightfall), adds no light and no texture, and is
// compiled into each material once, before the first frame.
// Course materials are shared and survive a world rebuild, and each build makes
// a new rim. The shader wrapper is installed once per material; a later rim
// only rebinds its uniforms, so the declarations are never injected twice.
const SLOTS=new WeakMap();
export function createCourseMoonRim(moon,{strength=4.4}={}){
 const direction={value:new THREE.Vector3().fromArray(COURSE_MOON_OFFSET).normalize()},color={value:new THREE.Color()},materials=new Set();
 function apply(material){
  if(!material||materials.has(material)||!material.isMeshLambertMaterial)return;
  let slot=SLOTS.get(material);
  if(slot){slot.direction=direction;slot.color=color;material.needsUpdate=true;materials.add(material);return;}
  slot={direction,color};SLOTS.set(material,slot);
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey(),rimScale=material.userData?.courseVergeTuft?'.45':'1.0';
  material.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer);shader.uniforms.courseMoonRimDirection=slot.direction;shader.uniforms.courseMoonRimColor=slot.color;
   if(!shader.fragmentShader.includes('#include <lights_fragment_end>'))return;
   shader.fragmentShader='uniform vec3 courseMoonRimDirection;\nuniform vec3 courseMoonRimColor;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`{
    vec3 moonRimToward=normalize(mat3(viewMatrix)*courseMoonRimDirection);
    float moonRimEdge=1.0-saturate(dot(geometryNormal,geometryViewDir));
    float moonRimLit=saturate(dot(geometryNormal,moonRimToward)*.75+.4);
    float moonRimBehind=saturate(dot(-geometryViewDir,moonRimToward)*.6+.55);
    // A squared falloff with a small unmultiplied floor: the cubed edge on dark
    // foliage albedo stayed below one display step, so silhouettes never read.
    reflectedLight.directDiffuse+=courseMoonRimColor*(${rimScale})*(moonRimEdge*moonRimEdge*(.4+.6*moonRimEdge))*moonRimLit*moonRimBehind*(diffuseColor.rgb*1.05+.026);
    // Crowns, roof pitches and open turf also hold a little of the sky's light,
    // scaled by their own colour so the dark stays dark and textured.
    float moonRimTop=saturate(dot(geometryNormal,normalize(mat3(viewMatrix)*vec3(0.0,1.0,0.0))));
    reflectedLight.directDiffuse+=courseMoonRimColor*(${rimScale})*(moonRimTop*moonRimTop*.2)*moonRimLit*diffuseColor.rgb;
   }
   #include <lights_fragment_end>`);
  };
  material.customProgramCacheKey=()=>key+'-course-moon-rim-v4-'+rimScale;material.needsUpdate=true;materials.add(material);
 }
 function update(){color.value.copy(moon.color).multiplyScalar(moon.intensity*strength);}
 update();
 return {apply,update,stats:()=>({materials:materials.size,color:color.value.getHex()})};
}
