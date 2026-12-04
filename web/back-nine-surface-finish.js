// Dedicated high-resolution turf is lit in the same world as Level 1 art.
// Preserve its albedo in shadow: the old constant floor erased the blades.
export function finishBackNineSurface(material,name,wetMasks=null){
 const turf=name==='grass'||name==='mown',sand=name==='sand';
 // Cut turf must keep the same authored albedo and moonlit floor as the
 // surrounding ground. Only untouched grass is replaced by the flood sheet.
 if(name==='mown')wetMasks=null;
 material.onBeforeCompile=s=>{
  if(turf){
   s.vertexShader='varying float vGrowth;varying vec2 vTurfMeters;varying vec3 vTurfNormal;\n'+s.vertexShader;
   s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec2 turfMeters=(modelMatrix*vec4(transformed,1.0)).xz;
    vTurfMeters=turfMeters;
    vTurfNormal=mat3(modelMatrix)*normal;
    vGrowth=.5+.25*sin(turfMeters.x*.39+sin(turfMeters.y*.13))+.25*cos(turfMeters.y*.29-turfMeters.x*.17);
   `);
   s.fragmentShader='varying float vGrowth;varying vec2 vTurfMeters;varying vec3 vTurfNormal;\nfloat turfHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\nfloat turfNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(turfHash(i),turfHash(i+vec2(1.0,0.0)),f.x),mix(turfHash(i+vec2(0.0,1.0)),turfHash(i+vec2(1.0,1.0)),f.x),f.y);}\n'+s.fragmentShader;
   if(wetMasks){s.uniforms.wetMasks=wetMasks;s.fragmentShader='uniform vec3 wetMasks[3];\n'+s.fragmentShader;}
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
    ${wetMasks?`// Opaque flooded turf replaces this surface. Reject its hidden
    // dry layer before texture/light work; retain the outer seam underneath.
    for(int wetZone=0;wetZone<3;wetZone++)if(wetMasks[wetZone].z>0.0){
     vec2 wetDelta=vTurfMeters-wetMasks[wetZone].xy;
     if(dot(wetDelta,wetDelta)<wetMasks[wetZone].z*wetMasks[wetZone].z)discard;
    }`:''}
    #ifdef USE_MAP
     vec3 turfTexel=texture2D(map,vMapUv).rgb;
     // Slightly desaturate the authored albedo before the cool night lighting.
     // Alternating mower-pass grain on short fairway/green cuts adds groundskeeping craft.
     float turfLuma=dot(turfTexel,vec3(.25,.6,.15));
     float cutBright=smoothstep(.34,.52,dot(diffuseColor.rgb,vec3(.3,.5,.2)));
     float fairwayMod=1.0;
     if(cutBright>.005){
      float mowStripe=.5+.5*sin(vTurfMeters.x*1.18+sin(vTurfMeters.y*.038)*.85);
      float crossPass=.5+.5*cos(vTurfMeters.y*.88-vTurfMeters.x*.16);
      fairwayMod=mix(.80,1.20,smoothstep(.24,.76,mowStripe))*mix(.94,1.06,smoothstep(.28,.72,crossPass));
     }
     float lawnMod=1.0,turfWorn=0.0,turfLitter=0.0;vec3 litterTone=vec3(0.0);
     if(cutBright*.92<.995){
      // Unmown rough lies in long dark drifts between paler, thinner ground;
      // worn straw patches and fallen leaves break the single green sheet.
      float driftA=turfNoise(vTurfMeters*.085),driftB=turfNoise(vTurfMeters*.31+7.0),driftC=turfNoise(vTurfMeters*1.7);
      float roughDrift=smoothstep(.42,.60,driftA*.62+driftB*.38);
      turfWorn=smoothstep(.565,.64,driftB*.5+turfNoise(vTurfMeters*.12+31.0)*.5+.07*driftC)*(1.0-roughDrift);
      float litterPixel=fwidth(vTurfMeters.x)+fwidth(vTurfMeters.y);
      float litterFade=1.0-smoothstep(.12,.4,litterPixel);
      if(litterFade>0.0){
       vec2 leafCell=floor(vTurfMeters*.75),leafIn=fract(vTurfMeters*.75)-.5;float leafSeed=turfHash(leafCell);
       float leafField=smoothstep(.42,.74,turfNoise(vTurfMeters*.07+13.0))+.8*smoothstep(22.0,37.0,abs(vTurfMeters.x));
       float leafTurn=leafSeed*6.28;vec2 leafAt=leafIn-(vec2(turfHash(leafCell+3.1),turfHash(leafCell+9.7))-.5)*.5;
       leafAt=vec2(leafAt.x*cos(leafTurn)-leafAt.y*sin(leafTurn),leafAt.x*sin(leafTurn)+leafAt.y*cos(leafTurn));
       turfLitter=step(1.0-.34*min(leafField,1.6),leafSeed)*step(length(leafAt*vec2(1.0,1.8)),.16)*litterFade;
       litterTone=mix(vec3(.34,.19,.06),vec3(.56,.40,.12),turfHash(leafCell+17.0));
      }
      float lawnBand=.5+.5*sin(vTurfMeters.x*.72+sin(vTurfMeters.y*.048)*1.35);
      float lawnGrain=fract(sin(dot(floor(vTurfMeters*11.0),vec2(127.1,311.7)))*43758.5453);
      float roughEdge=smoothstep(26.5,39.0,abs(vTurfMeters.x));
      lawnMod=mix(.885,1.115,smoothstep(.25,.75,lawnBand))*(.96+.08*lawnGrain)*mix(1.0,.74,roughEdge)*mix(1.1,.54,roughDrift*(.72+.28*driftC));
     }
     float stripeMod=mix(lawnMod,fairwayMod,cutBright*.92);
     // Terrain-reading relief: slopes facing the moon lift, lee slopes and
     // hollows sink. The moonlit floor below preserves this in the albedo.
     vec3 turfUp=normalize(vTurfNormal);
     stripeMod*=clamp(1.0+dot(turfUp.xz,vec2(-.95,.32))*3.4,.66,1.34);
     diffuseColor.rgb*=(mix(turfTexel,vec3(turfLuma),.28)*2.06+vec3(.018))*mix(.89,1.13,vGrowth)*stripeMod;
     float lawnOnly=1.0-cutBright*.92;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.45,.24)*(turfLuma*1.5+.14),turfWorn*.9*lawnOnly);
     diffuseColor.rgb=mix(diffuseColor.rgb,litterTone*(.7+turfLuma),turfLitter*lawnOnly);
    #endif
   `);
  }
  if(!turf)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.0)),vec3(.65));');
  if(sand){
   s.vertexShader='varying vec2 vSandMeters;\n'+s.vertexShader;
   s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSandMeters=(modelMatrix*vec4(transformed,1.0)).xz;');
   s.fragmentShader='varying vec2 vSandMeters;\n'+s.fragmentShader;
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 rakePoint=vSandMeters;
    float rakePhase=rakePoint.y*15.0+rakePoint.x*2.1+.7*sin(rakePoint.x*.65);
    float rakeWidth=max(fwidth(rakePhase),.055);
    float groove=1.0-smoothstep(.10,.10+rakeWidth,abs(fract(rakePhase)-.5));
    float rakeFade=1.0-smoothstep(.16,.65,rakeWidth);
    diffuseColor.rgb*=1.0-.16*groove*rakeFade;
   `);
  }
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   ${turf?'outgoingLight=max(outgoingLight,diffuseColor.rgb*vec3(.34,.40,.43));':sand?'outgoingLight+=diffuseColor.rgb*vec3(.15,.18,.205);':''}
   vec3 pixelShade=floor(sqrt(max(outgoingLight,vec3(0.0)))*96.0+.5)/96.0;
   outgoingLight=pixelShade*pixelShade;
   #include <opaque_fragment>
  `);
 };
 material.customProgramCacheKey=()=> 'back-nine-source-surfaces-v8'+(turf?'-turf'+(wetMasks?'-wet-mask':''):sand?'-sand':'');
}
