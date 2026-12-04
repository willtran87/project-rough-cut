import * as THREE from './vendor/three/three.module.js';
import * as Art from './pixel-art.js';
import {floodlightTint} from './floodlight-response.js';
import {pondBankGLSL,pondBankSeed} from './course-pond-bank.js';
import {createPondRunoff} from './course-pond-runoff.js';

// One opaque surface: illustrated reflections and ripples without a scene copy,
// refraction buffer, transparent stack, or a change to the pond's collision.
export function createPixelWater(parent,x,z,rx,rz,lamps=[],{runoff=false}={}){
  const outfall=runoff?createPondRunoff(parent,x,z,rx,rz):null;
  const clock={value:0},wind={value:0},shape={value:new THREE.Vector2(rx,rz)};
  const reflection={value:new THREE.Vector4(0,0,0,0)},axis={value:new THREE.Vector2(0,1)};
  const tint={value:new THREE.Color()};
  // View-dependent mirror images of the moon and of the nearest lit lanterns.
  // Slot 0 is the moon; each entry is the mirror point (pond metres), strength, size.
  const GLINTS=5,glintPoint={value:Array.from({length:GLINTS},()=>new THREE.Vector4())},glintAxis={value:Array.from({length:GLINTS},()=>new THREE.Vector2(0,1))},glintTint={value:Array.from({length:GLINTS},()=>new THREE.Color())};
  let glintSources=[],glintMoon=null,glintMoonBase=1;const moonToward=new THREE.Vector3();
  const lamp=lamps.filter(l=>Math.hypot(l.x-x,l.z-z)<18).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
  const material=new THREE.MeshBasicMaterial({color:0xffffff});
  material.onBeforeCompile=shader=>{
    shader.uniforms.waterClock=clock;shader.uniforms.waterWind=wind;shader.uniforms.waterShape=shape;shader.uniforms.bankSeed={value:pondBankSeed(x,z)};
    shader.uniforms.glintPoint=glintPoint;shader.uniforms.glintAxis=glintAxis;shader.uniforms.glintTint=glintTint;shader.uniforms.lampReflection=reflection;shader.uniforms.lampAxis=axis;shader.uniforms.lampTint=tint;
    shader.uniforms.reflectionArt={value:Art.texture('rough-cut-night-sky-v2')};
    shader.vertexShader='varying vec2 vWater;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWater=position.xy;');
    shader.fragmentShader='uniform float bankSeed;\n'+pondBankGLSL+'\nuniform vec4 glintPoint['+GLINTS+'];\nuniform vec2 glintAxis['+GLINTS+'];\nuniform vec3 glintTint['+GLINTS+'];\nuniform vec3 lampTint;\nuniform vec4 lampReflection;\nuniform vec2 lampAxis;\nuniform float waterWind;\nuniform float waterClock;\nuniform vec2 waterShape;\nuniform sampler2D reflectionArt;\nvarying vec2 vWater;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=floor(vWater*waterShape*96.0)/96.0;
      float radius=length(vWater);
      float edge=pondEdge(atan(vWater.y,vWater.x),bankSeed);
      if(radius>edge)discard;
      float bankDistance=(edge-radius)*min(waterShape.x,waterShape.y);
      float reedShadow=.5+.5*sin(p.x*1.8+sin(p.x*3.6)*.7);
      float wave=sin(p.y*19.0+sin(p.x*2.4+waterClock*.28)*1.8-waterClock*.72);
      float broken=.5+.5*sin(p.x*8.0+p.y*3.0+waterClock*.15);
      float glint=step(.94-waterWind*.025,wave)*step(.60,broken);
      float shallows=1.0-smoothstep(.025,.58,bankDistance);
      vec3 sky=texture2D(reflectionArt,vec2(.5+p.x*.025,.21+p.y*.04+wave*.002)).rgb;
      vec3 deep=mix(vec3(.009,.024,.030),vec3(.021,.048,.056),.5+.5*sin(p.y*.8));
      deep=mix(deep,sky*vec3(.35,.48,.46),.32);
      deep*=.55*mix(.68,1.0,reedShadow*smoothstep(.12,.65,1.0-radius));
      // Stable, clustered stones under shallow water. Their shoulders and lower
      // edges have distinct tones; the bed disappears gradually into deep water.
      vec3 water=deep;
      if(shallows>.001){
        vec2 cell=floor(p*5.0),q=fract(p*5.0)-.5;
        float seed=fract(sin(dot(cell,vec2(127.1,311.7))+bankSeed)*43758.5453);
        q+=vec2(sin(seed*21.0),cos(seed*17.0))*.15;
        float stone=1.0-step(.18+seed*.16,length(q*vec2(1.0,1.4)));
        float stoneFace=step(.015,q.y)*stone;
        float sediment=.5+.25*sin(p.x*4.0+sin(p.y*6.0))+.25*cos(p.y*9.0-p.x*2.0);
        vec3 bed=mix(vec3(.007,.012,.010),vec3(.014,.020,.015),floor(sediment*4.0)/4.0);
        bed=mix(bed,vec3(.021,.025,.018)+stoneFace*vec3(.006,.006,.004),stone*.55);
        water=mix(deep,bed,shallows*.7);
      }
      water+=glint*mix(vec3(.024,.042,.040),vec3(.062,.088,.084),step(.74,broken))*(1.0-shallows)*.68;
      // Pixel-stepped concentric wind ripples & broken silver moon-track reflection
      // give the dark hazard basin luminous depth even when floodlights are cut.
      float bankRing=sin(bankDistance*26.0-waterClock*1.35+sin(p.x*5.0)*.6);
      float shoreRipple=step(.88,bankRing)*smoothstep(.04,.22,bankDistance)*(1.0-smoothstep(.28,.85,bankDistance));
      water+=shoreRipple*vec3(.022,.038,.040)*(0.45+0.55*step(.45,broken));
      float mArg=(vWater.x+.18+wave*.035)/.26;
      float moonLane=exp(-mArg*mArg)*smoothstep(-.55,.45,vWater.y);
      float moonShards=step(.58,sin(p.y*34.0+wave*2.2-waterClock*.48))*step(.42,broken);
      water+=vec3(.032,.054,.062)*moonLane*(.28+.72*moonShards)*(1.0-shallows*.85);
      // Broken reflection of the actual nearby powered floodlight. Its mirror
      // point follows the viewing ray, while the source remains fixed in world.
      if(lampReflection.z>.001){
        vec2 delta=p-lampReflection.xy;
        float along=dot(delta,lampAxis),across=dot(delta,vec2(-lampAxis.y,lampAxis.x));
        float streak=exp(-across*across/0.035-along*along/1.1);
        float fragments=.18+.82*step(.35,sin(p.y*43.0+sin(p.x*11.0+waterClock*.4)-waterClock*.65));
        water+=lampTint*vec3(.15,.19,.18)*streak*fragments*lampReflection.z*(1.0-shallows);
      }
      for(int i=0;i<${GLINTS};i++){
        vec4 glint=glintPoint[i];if(glint.z<=.001)continue;
        vec2 gd=p-glint.xy;float gAlong=dot(gd,glintAxis[i]),gAcross=dot(gd,vec2(-glintAxis[i].y,glintAxis[i].x));
        float gStreak=exp(-gAcross*gAcross/(.028+glint.w*.012)-gAlong*gAlong/(glint.w*1.5));
        float gCore=exp(-(gAcross*gAcross+gAlong*gAlong*.3)/.05);
        float gBroken=.16+.84*step(.25,sin(p.y*41.0+sin(p.x*9.0+waterClock*.4)-waterClock*.6+float(i)*1.7));
        gBroken*=.5+.5*step(-.2,sin(p.x*19.0+p.y*6.0+float(i)*2.1+waterClock*.22));
        water+=glintTint[i]*(gStreak*gBroken*.55+gCore*(.55+.45*gBroken))*glint.z*(1.0-shallows*.8);
      }
      // An irregular dark meniscus anchors the bank without a bright outline.
      water*=mix(.58,1.0,smoothstep(.006,.065,bankDistance));
      diffuseColor.rgb=water;
    `);
  };
  material.customProgramCacheKey=()=> 'rough-cut-pixel-water-v10-mirror-glints';
  const mesh=new THREE.Mesh(new THREE.CircleGeometry(1,48),material);
  mesh.rotation.x=-Math.PI/2;mesh.scale.set(rx,rz,1);mesh.position.set(x,.083,z);parent.add(mesh);
  let time=0,last=null;
  return {update(frame,camera){outfall?.update(frame);const dt=last===null?0:Math.max(0,Math.min(.1,frame.time-last));if(last!==null&&frame.time<last)time=0;last=frame.time;if(!frame.paused&&!frame.reducedMotion){wind.value=THREE.MathUtils.damp(wind.value,THREE.MathUtils.clamp(frame.fx?.wind?.strength||0,0,1),2,dt);time+=dt*(1+wind.value*.3);}clock.value=time;
    if(lamp&&camera){const c=camera.position,t=(c.y-.083)/(c.y+3.13),px=c.x+(lamp.x-c.x)*t,pz=c.z+(lamp.z-c.z)*t;
      reflection.value.set(px-x,z-pz,THREE.MathUtils.clamp(frame.lightPower?.(lamp.source)??0,0,1),0);floodlightTint(reflection.value.z,tint.value);axis.value.set(lamp.x-c.x,c.z-lamp.z).normalize();}
    if(camera&&(glintMoon||glintSources.length)){const c=camera.position,hc=Math.max(.05,c.y-.083);
      if(glintMoon){const m=moonToward,k=hc/Math.max(.08,m.y);glintPoint.value[0].set(c.x+m.x*k-x,z-(c.z+m.z*k),THREE.MathUtils.clamp(glintMoon.intensity/glintMoonBase,0,1.2),1.5);glintAxis.value[0].set(m.x,-m.z).normalize();glintTint.value[0].setRGB(.20,.27,.30);}
      for(let i=0;i<glintSources.length;i++){const g=glintSources[i],sp=g.source.position,t=hc/(hc+Math.max(.05,sp.y-.083)),px=c.x+(sp.x-c.x)*t,pz=c.z+(sp.z-c.z)*t;
        glintPoint.value[i+1].set(px-x,z-pz,Math.min(1.2,g.source.intensity??1)*g.weight,3);glintAxis.value[i+1].set(sp.x-c.x,c.z-sp.z).normalize();}}
    outfall?.setLight(tint.value,reflection.value.z);
  },
  // sources: fixed lit points with a live .intensity (lantern glow anchors).
  setGlints(sources=[],moon=null){
    glintSources=sources.map(source=>({source,d:Math.hypot(source.position.x-x,source.position.z-z)})).filter(g=>g.d<Math.max(rx,rz)+13).sort((a,b)=>a.d-b.d).slice(0,GLINTS-1).map(g=>({source:g.source,weight:1-.5*THREE.MathUtils.smoothstep(g.d,Math.max(rx,rz)+4,Math.max(rx,rz)+13)}));
    for(let i=1;i<GLINTS;i++){glintPoint.value[i].set(0,0,0,1);glintTint.value[i].setRGB(.34,.20,.07);}
    glintMoon=moon;if(moon){glintMoonBase=moon.intensity||1;moonToward.copy(moon.position).sub(moon.target.position).normalize();}
  },stats:()=>({glints:glintSources.length+(glintMoon?1:0),time,wind:wind.value,opaque:true,draws:1,position:[x,.083,z],radius:[rx,rz],runoff:outfall?.stats()||null,reflection:{source:lamp?.source.id||null,point:reflection.value.toArray().slice(0,2),power:reflection.value.z}})};
}
