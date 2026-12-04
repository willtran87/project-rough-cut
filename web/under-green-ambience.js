// Air and light that make the drain feel inhabited by weather: dust turning in
// each lamp's cone, sand trickling from the bunker cut, steam at the pressure
// valves, thin mist lying over every channel, slow drips from the root tips,
// and moonlight through the course grates (a barred pool on the paving and a
// faint shaft above it).
//
// Cost: two draw calls for the whole level. Every particle is animated in the
// vertex shader from the simulation clock, so nothing is written per frame,
// pause freezes it, and a rear glance never restarts it. Presentation only:
// no collision, no simulation state, no light the rules can read.
import * as THREE from './vendor/three/three.module.js';

const MOTE=0,FALL=1,RISE=2,DRIFT=3;
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};

function particleAtlas(){
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=32;const c=canvas.getContext('2d'),data=c.createImageData(64,32);
 for(let y=0;y<32;y++)for(let x=0;x<64;x++){
  const soft=x<32,px=((soft?x:x-32)-15.5)/15.5,py=(y-15.5)/15.5,r=Math.hypot(px,py);
  // Left: a soft uneven body for mist, steam and out-of-focus dust.
  // Right: a small hard grain for sand and falling water.
  const alpha=soft?Math.max(0,1-r)**1.8*(.86+.14*Math.sin(px*6.1+py*3.3)):(Math.abs(px)<.42&&Math.abs(py)<.62?1:Math.abs(px)<.62&&Math.abs(py)<.86?.45:0);
  data.data.set([255,255,255,Math.round(Math.min(1,alpha)*255)],(y*64+x)*4);
 }
 c.putImageData(data,0,0);const texture=new THREE.CanvasTexture(canvas);texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearFilter;texture.generateMipmaps=false;return texture;
}

function moonAtlas(){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const c=canvas.getContext('2d'),data=c.createImageData(256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  let value;
  if(x<128){
   // Light pool: the grate's opening, softened by its height, crossed by the
   // shadows of its long bars and two cross braces.
   const u=(x+.5)/128,v=(y+.5)/256,edge=Math.min(u,1-u)/.2,end=Math.min(v,1-v)/.14;
   const body=Math.min(1,Math.max(0,edge))*Math.min(1,Math.max(0,end));
   const bar=Math.abs(((u*.76+.12)*6.15)%1-.5),barShade=Math.min(1,Math.max(0,(bar-.1)/.16));
   const brace=Math.min(Math.abs(v-.24),Math.abs(v-.76)),braceShade=Math.min(1,Math.max(0,(brace-.012)/.02));
   value=body*body*(3-2*body)*(.2+.8*barShade)*(.35+.65*braceShade);
  }else{
   // Shaft: brightest under the grate, thinning toward the floor, with soft
   // sides and a few uneven vertical streaks.
   const u=(x-127.5)/128,v=1-(y+.5)/256,side=Math.sin(Math.PI*u);
   value=side*side*(.25+.75*v*v)*(.72+.28*Math.sin(u*37.)*Math.sin(u*11.+1.))*Math.min(1,(1-v)*9);
  }
  const level=Math.round(Math.min(1,Math.max(0,value))*255);data.data.set([level,level,level,255],(y*256+x)*4);
 }
 c.putImageData(data,0,0);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;return texture;
}

// Moonlight falls slightly off vertical, so the pool sits just north-east of
// its grate and the shaft leans to meet it.
const MOON_SLANT=Object.freeze({x:.22,y:.5});
export function drainMoonPools(wells){return wells.map(w=>({id:w.id,x:w.x+MOON_SLANT.x,y:w.y+MOON_SLANT.y,w:w.w*1.3,d:w.d*1.22,top:w.bottom??4.8,wellX:w.x,wellY:w.y,wellW:w.w,wellD:w.d}));}

export function createDrainAmbience({scene,lamps=[],waters=[],wells=[],valves=[],sand=[],drips=[],software=false}){
 if(software)return {update(){},setEnabled(){},stats:()=>({kind:'ambient-air',enabled:false,instances:0,draws:0}),dispose(){}};
 const origin=[],params=[],extent=[],tint=[];let seed=1;
 const add=(kind,x,height,y,size,rate,ex,eh,ey,r,g,b,a)=>{origin.push(x,height,-y);params.push(kind,hash(seed++)*8,rate,size);extent.push(ex,eh,ey);tint.push(r,g,b,a);};
 const colour=new THREE.Color();
 // Dust in the lamp cones: densest just under the cage, tinted by the lamp.
 lamps.forEach((lamp,l)=>{
  colour.setHex(lamp.color??0xe9b575);const top=(lamp.height??2.8)-.35;
  for(let i=0;i<16;i++){
   const a=hash(seed+3)*Math.PI*2,fall=.15+hash(seed+5)*1.5,radius=(.12+fall*.5)*Math.sqrt(hash(seed+7));
   add(MOTE,lamp.x+Math.cos(a)*radius,top-fall,lamp.y+Math.sin(a)*radius,.018+hash(seed+9)*.016,.011+hash(seed+11)*.012,.16,.1,.16,colour.r,colour.g,colour.b,(.85-fall*.3)*(lamp.power??1));
  }
 });
 const pools=drainMoonPools(wells);
 // Dust and, in the bunker, sand grains drifting through each moonlit shaft.
 for(const pool of pools)for(let i=0;i<22;i++){
  const t=hash(seed+2),height=.3+t*(pool.top-.5);
  add(MOTE,pool.wellX+(hash(seed+4)-.5)*pool.wellW*.8+MOON_SLANT.x*(1-height/pool.top),height,pool.wellY+(hash(seed+6)-.5)*pool.wellD*.8+MOON_SLANT.y*(1-height/pool.top),.013+hash(seed+8)*.013,.009+hash(seed+10)*.01,.2,.12,.2,.62,.78,1,.5);
 }
 // Sand trickles: a thin broken thread of grains from each authored lip.
 for(const s of sand)for(let i=0;i<(s.count??18);i++)add(FALL,s.x,s.height,s.y,.007+hash(seed+1)*.006,(1.05+hash(seed+3)*.5)*Math.sqrt(2.5/s.fall),s.spread??.05,s.fall,1,.5,.4,.24,.85);
 // Slow drips from root tips and pipe joints.
 for(const d of drips)add(FALL,d.x,d.height,d.y,.016,.17+hash(seed+1)*.1,.005,d.height-.02,.17,.6,.72,.72,.85);
 // Steam leaking at the pressure valves.
 for(const v of valves)for(let i=0;i<7;i++)add(RISE,v.x,v.height,v.y,.2+hash(seed+1)*.12,.16+hash(seed+3)*.1,v.spread??.5,v.rise??.75,v.spread??.5,.6,.68,.66,.2);
 // A thin lid of mist over every channel, whether or not it is running.
 for(const w of waters){
  const along=w.axis==='x',spanX=(along?w.depth:w.width)*.36,spanY=(along?w.width:w.depth)*.36;
  for(let i=0;i<7;i++)add(DRIFT,w.x+(hash(seed+1)-.5)*spanX*1.6,.2+hash(seed+3)*.22,w.y+(hash(seed+5)-.5)*spanY*1.6,1.5+hash(seed+7)*.9,.012+hash(seed+9)*.01,spanX*.45,.05,spanY*.45,.46,.66,.64,.13);
 }
 const count=origin.length/3,quad=new THREE.PlaneGeometry(1,1),geometry=new THREE.InstancedBufferGeometry();
 geometry.index=quad.index;geometry.setAttribute('position',quad.attributes.position);geometry.setAttribute('uv',quad.attributes.uv);
 geometry.setAttribute('aOrigin',new THREE.InstancedBufferAttribute(new Float32Array(origin),3));
 geometry.setAttribute('aParams',new THREE.InstancedBufferAttribute(new Float32Array(params),4));
 geometry.setAttribute('aExtent',new THREE.InstancedBufferAttribute(new Float32Array(extent),3));
 geometry.setAttribute('aTint',new THREE.InstancedBufferAttribute(new Float32Array(tint),4));
 geometry.instanceCount=count;
 const atlas=particleAtlas(),uniforms={uTime:{value:0},uMap:{value:atlas},uFogColor:{value:new THREE.Color()},uFog:{value:new THREE.Vector2(14,43)},uFade:{value:30}};
 const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:`
   attribute vec3 aOrigin;attribute vec4 aParams;attribute vec3 aExtent;attribute vec4 aTint;
   uniform float uTime;uniform vec2 uFog;uniform float uFade;
   varying vec2 vUv;varying vec4 vTint;varying float vFog;
   void main(){
    float kind=aParams.x,phase=aParams.y,size=aParams.w,cycle=uTime*aParams.z+phase,f=fract(cycle),lap=floor(cycle);
    float jitter=fract(sin(lap*12.9898+phase*78.233)*43758.5453);
    vec3 centre=aOrigin;vec2 scale=vec2(size);float alpha=aTint.a,tile=0.;
    if(kind<.5){
     centre+=aExtent*vec3(sin(cycle*6.2832+phase*17.),sin(cycle*4.1+phase*31.),cos(cycle*5.3+phase*9.));
     alpha*=.5+.5*sin(uTime*(.6+fract(phase*7.3))+phase*40.);
    }else if(kind<1.5){
     // aExtent: x lateral scatter, y fall height, z the share of each cycle
     // spent falling (a drip waits; a sand thread runs continuously).
     float live=step(f,aExtent.z);f=min(1.,f/aExtent.z);
     centre.xz+=aExtent.x*(vec2(jitter,fract(jitter*7.13))-.5)*(.4+f);
     centre.y-=aExtent.y*f*f;
     scale=vec2(size,size*(1.+2.6*f));alpha*=live*min(1.,f*14.)*min(1.,(1.-f)*10.);tile=1.;
    }else if(kind<2.5){
     centre+=aExtent*vec3((jitter-.5)*f,f,(fract(jitter*5.7)-.5)*f);
     scale=vec2(size*(.55+1.9*f));alpha*=sin(3.14159*f)*sin(3.14159*f);
    }else{
     centre.xz+=aExtent.xz*vec2(sin(cycle*6.2832),cos(cycle*4.7+phase*5.));centre.y+=aExtent.y*sin(cycle*3.1+phase);
     scale=vec2(size,size*.34);alpha*=.6+.4*sin(cycle*9.+phase*3.);
    }
    vec4 mv=viewMatrix*vec4(centre,1.);float away=-mv.z;
    alpha*=smoothstep(.3,1.2,away)*(1.-smoothstep(uFade*.72,uFade,away));
    mv.xy+=position.xy*scale;gl_Position=projectionMatrix*mv;
    vUv=vec2((uv.x+tile)*.5,uv.y);vTint=vec4(aTint.rgb,alpha);vFog=smoothstep(uFog.x,uFog.y,away);
   }`,
  fragmentShader:`
   uniform sampler2D uMap;uniform vec3 uFogColor;
   varying vec2 vUv;varying vec4 vTint;varying float vFog;
   void main(){
    float alpha=texture2D(uMap,vUv).a*vTint.a;if(alpha<.004)discard;
    gl_FragColor=vec4(mix(vTint.rgb,uFogColor,vFog),alpha*(1.-vFog*.6));
    #include <colorspace_fragment>
   }`});
 const mesh=new THREE.Mesh(geometry,material);mesh.name='Drain ambient air';mesh.frustumCulled=false;mesh.renderOrder=1.6;scene.add(mesh);
 // Moonlight: one additive mesh for every pool and shaft.
 const positions=[],uvs=[],colours=[],indices=[];
 const quadAt=(a,b,c,d,u0,u1,level)=>{const base=positions.length/3;positions.push(...a,...b,...c,...d);uvs.push(u0,0,u1,0,u1,1,u0,1);for(let i=0;i<4;i++)colours.push(.5*level,.72*level,level);indices.push(base,base+1,base+2,base,base+2,base+3);};
 for(const p of pools){
  const x0=p.x-p.w/2,x1=p.x+p.w/2,z0=-(p.y-p.d/2),z1=-(p.y+p.d/2),h=.012;
  quadAt([x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1],0,.5,.2);
  // Two crossed leaning sheets read as a volume from any approach.
  const top=p.top,bx0=p.wellX-p.wellW/2,bx1=p.wellX+p.wellW/2,bz=-p.wellY,fz=-p.y;
  quadAt([x0,h,fz],[x1,h,fz],[bx1,top,bz],[bx0,top,bz],.5,1,.07);
  const by0=-(p.wellY-p.wellD/2),by1=-(p.wellY+p.wellD/2);
  quadAt([p.x,h,z0],[p.x,h,z1],[p.wellX,top,by1],[p.wellX,top,by0],.5,1,.055);
 }
 let moon=null,moonTexture=null;
 if(positions.length){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));g.setIndex(indices);
  moonTexture=moonAtlas();
  moon=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:moonTexture,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  moon.name='Drain moonlight';moon.renderOrder=1.2;scene.add(moon);
 }
 let enabled=true;
 return {
  setEnabled(value){enabled=!!value;mesh.visible=enabled;},
  update(time,reduced){
   uniforms.uTime.value=reduced?0:time;
   if(scene.fog){uniforms.uFogColor.value.copy(scene.fog.color);uniforms.uFog.value.set(scene.fog.near,scene.fog.far);uniforms.uFade.value=Math.min(30,scene.fog.far*.8);}
  },
  stats:()=>({kind:'ambient-air',enabled,instances:count,pools:pools.length,draws:(mesh.visible?1:0)+(moon?1:0),perFrameWrites:0}),
  dispose(){mesh.removeFromParent();geometry.dispose();quad.dispose();material.dispose();atlas.dispose();if(moon){moon.removeFromParent();moon.geometry.dispose();moon.material.dispose();moonTexture.dispose();}}
 };
}
