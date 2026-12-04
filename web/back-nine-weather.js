import {bindLampUniforms,lampGLSL} from './back-nine-glow-sprites.js';

// Drizzle is presentation only. The sheen below changes how paved and mown
// ground answers light; it never reads or writes grip, wet zones, irrigation
// or anything Joe senses. Flooded turf keeps its own, far stronger water.
// Applied after every other ground finish, so it may read the practical
// lamps' own contribution and gloss the ground around each lantern.
export function finishWetSheen(material,lamps,time,amount=1,pools=true){
 if(!material?.isMeshLambertMaterial||material.userData.wetSheen)return false;
 material.userData.wetSheen=true;
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  if(!shader.fragmentShader.includes('#include <opaque_fragment>')||!shader.vertexShader.includes('#include <begin_vertex>'))return;
  shader.uniforms.wetTime=time;bindLampUniforms(shader.uniforms,lamps);
  shader.vertexShader='varying vec3 vWetPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWetPoint=(modelMatrix*vec4(transformed,1.0)).xyz;');
  const practical=shader.fragmentShader.includes('vec3 practicalDiffuse=');
  shader.fragmentShader='uniform float wetTime;varying vec3 vWetPoint;\n'+lampGLSL+'float wetHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   {
    vec3 wetEye=normalize(cameraPosition-vWetPoint);
    // Broad shallow films & pooled asphalt lenses: patchy storm sheen, never uniform gloss.
    float filmNoise=.5+.3*sin(vWetPoint.x*.9+sin(vWetPoint.z*.6))+.2*sin(vWetPoint.z*1.3-vWetPoint.x*.4);
    float wetFilm=smoothstep(.30,.70,filmNoise);
    // Puddles have a firm, irregular margin: a dark lens with a bright lip.
    float poolEdge=filmNoise+.07*sin(vWetPoint.x*3.7+vWetPoint.z*2.3)*sin(vWetPoint.z*4.1-vWetPoint.x*1.9);
    float wetPool=${pools?'smoothstep(.81,.84,poolEdge)':'0.0'};
    float poolLip=smoothstep(.79,.815,poolEdge)*(1.0-smoothstep(.815,.845,poolEdge));
    float wf=1.0-max(wetEye.y,0.0),wf2=wf*wf,wetGrazing=wf2*wf2*sqrt(wf);
    vec3 wetLight=vec3(.050,.076,.098)*wetGrazing*(.32+.68*wetFilm)*(1.0-.55*wetPool);
    // Standing water darkens its bed and returns a little of the storm sky.
    outgoingLight=mix(outgoingLight,outgoingLight*.34+vec3(.006,.011,.019),wetPool);wetLight+=vec3(.026,.042,.062)*wetPool*wf2*wf+vec3(.014,.022,.030)*poolLip*wf;
    float splashRing=0.0;
    if(wetPool>0.0&&wetTime>.001){
     vec2 ringCell=floor(vWetPoint.xz*1.6),ringLocal=fract(vWetPoint.xz*1.6)-.5;
     float ringSeed=wetHash(ringCell);
     if(ringSeed>=.55){
      float ringPhase=fract(wetTime*.85+ringSeed);
      splashRing=wetPool*step(abs(length(ringLocal)-ringPhase*.38),.032)*(1.0-ringPhase);
      wetLight+=vec3(.042,.062,.075)*splashRing;
     }
    }
    vec2 wetTexel=floor(vWetPoint.xz*24.0);
    bool hasWetNormal=false;vec3 wetNormal=vec3(0.0,1.0,0.0);
    bool hasWetTwinkle=false;float wetTwinkle=0.0;
    for(int i=0;i<2;i++){
     vec3 toLamp;float reach=glowLampReach(i,vWetPoint,toLamp);if(reach<=0.0)continue;
     if(!hasWetNormal){hasWetNormal=true;float wetGrain=wetHash(wetTexel);wetNormal=normalize(vec3((wetGrain-.5)*mix(.22,.07,wetPool),1.0,(wetHash(wetTexel+7.3)-.5)*mix(.22,.07,wetPool)));}
     if(!hasWetTwinkle){hasWetTwinkle=true;wetTwinkle=step(.988,wetHash(wetTexel+floor(wetTime*5.0)*.61));}
     float streak=pow(max(dot(wetNormal,normalize(toLamp+wetEye)),0.0),mix(38.0,64.0,wetPool));
     wetLight+=glowLampColor[i]*reach*(streak*(1.55+.85*wetPool)*(.35+.65*wetFilm)+wetTwinkle*.42+splashRing*.55);
    }
    ${practical?`float pracLum=dot(practicalDiffuse,vec3(.3,.6,.1));if(pracLum>0.00001){if(!hasWetTwinkle)wetTwinkle=step(.988,wetHash(wetTexel+floor(wetTime*5.0)*.61));wetLight+=practicalDiffuse*(.4*wetFilm+.15)+vec3(1.0,.8,.5)*pracLum*wetTwinkle*2.0;}`:''}
    outgoingLight+=wetLight*${amount.toFixed(2)};
   }
   #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=>key+'-back-nine-wet-sheen-v8-'+amount.toFixed(2)+(pools?'':'-film');material.needsUpdate=true;
 return true;
}
