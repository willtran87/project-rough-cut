import * as THREE from './vendor/three/three.module.js';
import * as Art from './pixel-art.js';
import {pathWearPatches,PATH_WEAR_COLORS} from './course-path-wear.js';
export {paintApproachWear} from './course-approach-wear.js';

// The large atlas owns route/footing colors; this small source-art texture owns
// close turf detail. Its world scale stays constant across resolution settings.
export function detailedGroundMaterial(map,nearDetail=true) {
  const detail = Art.texture('rough-cut-course-ground-v4', [600,650,256,256], null, true);
  const litter = Art.texture('rough-cut-architecture-surfaces-v1',[1024,512,512,512],null,true);
  const material = new THREE.MeshLambertMaterial({ map });
  // Software rasterizers keep the original single-fetch floor.
  if(nearDetail)material.defines={GROUND_NEAR_DETAIL:1};
  material.onBeforeCompile = shader => {
    shader.uniforms.turfDetail = { value: detail };
    shader.uniforms.forestDetail = { value: litter };
    shader.vertexShader='varying vec2 vGroundMeters;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGroundMeters=(modelMatrix*vec4(transformed,1.0)).xz;');
    shader.fragmentShader = 'uniform sampler2D turfDetail;\nuniform sampler2D forestDetail;\nvarying vec2 vGroundMeters;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      vec2 p=vGroundMeters;
      // Close to the eye one atlas texel (about 3 cm) covers a block of screen
      // pixels. Within a few metres the four nearest texels are blended and a
      // finer grain is laid over them; at distance the crisp atlas is unchanged.
      float groundNear=0.0,groundGrit=0.0;
      #if defined(USE_MAP)&&defined(GROUND_NEAR_DETAIL)
      groundNear=1.0-smoothstep(4.5,12.0,length(vec3(cameraPosition.xz-p,cameraPosition.y)));
      if(groundNear>.002){
        vec2 atlasSize=vec2(textureSize(map,0)),atlasAt=vMapUv*atlasSize-.5,atlasCell=floor(atlasAt),atlasMix=atlasAt-atlasCell;
        atlasMix=atlasMix*atlasMix*(3.0-2.0*atlasMix);
        vec3 a00=textureLod(map,(atlasCell+vec2(.5,.5))/atlasSize,0.0).rgb,a10=textureLod(map,(atlasCell+vec2(1.5,.5))/atlasSize,0.0).rgb;
        vec3 a01=textureLod(map,(atlasCell+vec2(.5,1.5))/atlasSize,0.0).rgb,a11=textureLod(map,(atlasCell+vec2(1.5,1.5))/atlasSize,0.0).rgb;
        vec3 atlasSoft=mix(mix(a00,a10,atlasMix.x),mix(a01,a11,atlasMix.x),atlasMix.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*atlasSoft,groundNear);
        // Worn paths, sand and bare footing read warmer than turf in the atlas.
        groundGrit=groundNear*smoothstep(-.004,.035,atlasSoft.r-atlasSoft.g*.96);
      }
      #endif
      float growthPatch=.5+.25*sin(p.x*.61+sin(p.y*.19))+.25*cos(p.y*.43-p.x*.24);
      vec3 turf = mix(texture2D(turfDetail,p/1.7).rgb,texture2D(turfDetail,vec2(-p.y,p.x)/2.3+vec2(.37,.19)).rgb,smoothstep(.25,.75,growthPatch));
      float grain = clamp(dot(turf, vec3(.25,.60,.15)) * 14.0, 0.0, 1.0);
      // Broad growth patches break repetition without altering the route's hue.
      diffuseColor.rgb *= mix(.81,1.20,grain)*mix(.92,1.06,growthPatch);
      if(groundNear>.002){
        // Blade-scale turf from the same source art, and pebble grit on paths.
        vec3 fine=texture2D(turfDetail,p/.47+vec2(.13,.71)).rgb;
        float blade=clamp(dot(fine,vec3(.25,.60,.15))*14.0,0.0,1.0);
        vec2 gritCell=floor(p*56.0);
        float gritSeed=fract(sin(dot(gritCell,vec2(91.7,157.3)))*43758.5453);
        float pebble=mix(.80,1.16,gritSeed)+step(.93,gritSeed)*.30-step(gritSeed,.07)*.22;
        diffuseColor.rgb*=mix(1.0,mix(mix(.74,1.30,blade),pebble,groundGrit/max(groundNear,.002)),groundNear);
      }
      float fringe=smoothstep(11.9,14.0,abs(p.x)+.16*sin(p.y*.9));
      fringe=max(fringe,smoothstep(117.8,120.1,-p.y));
      fringe=max(fringe,smoothstep(1.0,3.3,p.y));
      vec2 forestDx=dFdx(p/2.6),forestDy=dFdy(p/2.6);
      if(fringe>.001){
        vec3 soil=textureGrad(forestDetail,p/2.6,forestDx,forestDy).rgb;
        diffuseColor.rgb=mix(diffuseColor.rgb,soil*vec3(.55,.64,.57),fringe*.82);
      }
    `);
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      {
        // Grazing pixel-anchored midnight dew glints catch moonlight, lanterns and mower beams
        // across damp turf without adding draw calls or muddying woodland soil fringes.
        vec2 dewCell=floor(vGroundMeters*30.0);
        float dewSeed=fract(sin(dot(dewCell,vec2(127.1,311.7)))*43758.5453);
        float dewSpark=step(.968,dewSeed)*step(.35,growthPatch)*(1.0-fringe);
        if(dewSpark>0.0){
          vec2 camDelta=cameraPosition.xz-vGroundMeters;
          float dist=length(camDelta);
          float grazing=1.0-clamp(abs(cameraPosition.y)/max(dist,1.0),0.0,1.0);
          float g2=grazing*grazing;
          float nearFade=(1.0-smoothstep(18.0,42.0,dist))*smoothstep(1.2,3.4,dist);
          vec3 dewTint=min(vec3(.16,.20,.19),outgoingLight*2.1+vec3(.008,.016,.018));
          outgoingLight+=dewSpark*nearFade*(.20+.80*g2*sqrt(grazing))*dewTint;
        }
      }
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey = () => 'rough-cut-source-turf-v4-near-detail-'+nearDetail;
  return material;
}

export async function finishPaths(g, data, tx, ty, xScale, scale, pixelsPerMeter, cancelled=()=>false) {
  let painted=0;
  for(const mark of pathWearPatches(data,xScale,scale)){
    if(cancelled())return;
    g.fillStyle=PATH_WEAR_COLORS[mark.kind];g.beginPath();
    mark.points.forEach((p,i)=>{const x=Math.round(tx(p.x)),y=Math.round(ty(p.z));if(i)g.lineTo(x,y);else g.moveTo(x,y);});
    g.closePath();g.fill();
    if(++painted%256===0){await new Promise(resolve=>setTimeout(resolve,0));if(cancelled())return;}
  }
}
