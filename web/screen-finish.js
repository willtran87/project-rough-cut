// Shared final-image pass for every chapter: bloom on bright lamps, a per-chapter
// colour grade, vignette and film grain. The chapter draws its frame to the
// screen exactly as before, then calls apply(): the finished frame is copied
// into a texture and redrawn through the grade. Working from the finished
// frame (rather than rendering the scene into a linear target) keeps every
// authored blend, tone map and unlit material identical underneath.
// At level 'off' apply() does nothing.
//
// Cost at 'high': one frame copy, one full-resolution composite and five
// quarter/eighth resolution passes. At 'low' the bloom passes are skipped.
// Nothing here adds scene draw calls.
//
// THREE is passed in because chapters load three.js by different specifiers and
// a page must never hold two copies of it.

export const LOOKS={
 // shadowTint/highTint multiply dark and bright areas of the finished frame.
 // softKnee gently rolls off harsh un-tonemapped spotlight/headlamp clipping in Chapters 2-4.
 nightOrder:{shadowTint:[.98,1.03,1.12],highTint:[1.06,1.02,.94],saturation:1.1,contrast:1,vignette:.15,grain:.03,bloom:.6,threshold:.6,softKnee:0},
 backNine:{shadowTint:[.92,.98,1.1],highTint:[1.07,1.02,.92],saturation:1.1,contrast:1.06,vignette:.2,grain:.028,bloom:.54,threshold:.66,softKnee:.28},
 underGreen:{shadowTint:[1.04,1.16,1.1],highTint:[1.1,1.06,.96],saturation:1.02,contrast:1.02,vignette:.1,grain:.03,bloom:.5,threshold:.6,softKnee:.26},
 finalCut:{shadowTint:[.95,.98,1.06],highTint:[1.07,1.0,.92],saturation:1.08,contrast:1.05,vignette:.2,grain:.028,bloom:.45,threshold:.7,softKnee:.32},
};
export const FINISH_LEVELS=['off','low','high'];

const VERT='varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const BRIGHT=`uniform sampler2D tScene;uniform float threshold;varying vec2 vUv;
void main(){vec3 raw=texture2D(tScene,vUv).rgb;
 vec3 c=vec3(raw.r>=0.?min(raw.r,4.):0.,raw.g>=0.?min(raw.g,4.):0.,raw.b>=0.?min(raw.b,4.):0.);
 float l=max(c.r,max(c.g,c.b));
 float k=smoothstep(threshold,1.,l);gl_FragColor=vec4(c*k,1.);}`;
const BLUR=`uniform sampler2D tMap;uniform vec2 step;varying vec2 vUv;
void main(){vec3 c=texture2D(tMap,vUv).rgb*.227;
 c+=(texture2D(tMap,vUv+step*1.385).rgb+texture2D(tMap,vUv-step*1.385).rgb)*.316;
 c+=(texture2D(tMap,vUv+step*3.231).rgb+texture2D(tMap,vUv-step*3.231).rgb)*.0703;
 gl_FragColor=vec4(c,1.);}`;
const FINAL=`uniform sampler2D tScene,tBloomA,tBloomB;uniform float bloom,saturation,contrast,vignette,grain,grainScale,time,pulse,flash,fade,softKnee;
uniform vec3 shadowTint,highTint,flashColor;varying vec2 vUv;
// Hash without sine or large multipliers: the earlier fract(p*k) form showed a
// regular cross-hatch on dark sky.
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 vec3 g=clamp(texture2D(tScene,vUv).rgb,0.,1.);
 if(softKnee>0.){
  float peak=max(g.r,max(g.g,g.b));
  if(peak>.62){float t=(peak-.62)/.38,rolled=.62+.38*(t/(1.+softKnee*t))*(1.+softKnee*.22);g*=min(1.,rolled/max(peak,1e-4));}
 }
 if(bloom>0.){vec3 b=clamp((texture2D(tBloomA,vUv).rgb*.6+texture2D(tBloomB,vUv).rgb*.4)*bloom,0.,1.);g=1.-(1.-g)*(1.-b);}
 float l=dot(g,vec3(.2126,.7152,.0722));
 g=mix(vec3(l),g,saturation);
 g=(g-.1)*contrast+.1;
 g*=mix(shadowTint,highTint,smoothstep(0.,.75,l));
 if(vignette+pulse>0.){
  vec2 q=(vUv-.5)*vec2(1.,.84);
  g*=1.-smoothstep(.1156,.7396,dot(q,q))*(vignette+pulse*.4);
 }
 if(grain>0.){
  float tick=floor(time*24.);g+=(hash(floor(gl_FragCoord.xy/grainScale)+vec2(mod(tick*37.,251.),mod(tick*91.,241.)))-.5)*grain;
 }
 if(flash>0.)g=mix(g,flashColor,flash);
 gl_FragColor=vec4(clamp(g,0.,1.)*fade,1.);
}`;

export function createScreenFinish(THREE,renderer,{look=LOOKS.nightOrder,level='high',reduced=false,overlay=null,deferWarm=false}={}){
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1),geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
 const quad=new THREE.Mesh(geometry,null);quad.frustumCulled=false;const scene=new THREE.Scene();scene.add(quad);
 const placeholder=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);
 placeholder.minFilter=placeholder.magFilter=THREE.LinearFilter;placeholder.generateMipmaps=false;placeholder.needsUpdate=true;
 // Every pass reads and writes display-referred values, so nothing is tone
 // mapped or colour-converted a second time.
 const pass=(fragmentShader,uniforms)=>new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader,uniforms,depthTest:false,depthWrite:false,toneMapped:false,fog:false});
 const target=(w,h)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false});
 const size=new THREE.Vector2(),savedViewport=new THREE.Vector4(),savedScissor=new THREE.Vector4(),state={level:FINISH_LEVELS.includes(level)?level:'high',reduced};
 let frame=null,quarter=[],eighth=[],failed=false,applied=0,warmed=false,appliedFilter='',appliedOverlay='';
 const bright=pass(BRIGHT,{tScene:{value:placeholder},threshold:{value:look.threshold}});
 const blur=pass(BLUR,{tMap:{value:placeholder},step:{value:new THREE.Vector2()}});
 const final=pass(FINAL,{tScene:{value:placeholder},tBloomA:{value:placeholder},tBloomB:{value:placeholder},bloom:{value:0},saturation:{value:1},contrast:{value:1},vignette:{value:0},grain:{value:0},grainScale:{value:1},time:{value:0},pulse:{value:0},flash:{value:0},fade:{value:1},softKnee:{value:0},shadowTint:{value:new THREE.Color(1,1,1)},highTint:{value:new THREE.Color(1,1,1)},flashColor:{value:new THREE.Color(1,1,1)}});
 const current={softKnee:0,...look},dynamic={tension:0,pulse:0,flash:0,fade:1,bloomScale:1};
 function applyLook(){
  const u=final.uniforms;u.saturation.value=current.saturation;u.contrast.value=current.contrast;u.softKnee.value=current.softKnee||0;
  u.shadowTint.value.setRGB(...current.shadowTint);u.highTint.value.setRGB(...current.highTint);bright.uniforms.threshold.value=current.threshold;
 }
 applyLook();
 function clearFallback(){
  if(appliedFilter&&renderer?.domElement?.style){renderer.domElement.style.filter='';appliedFilter='';}
  if(appliedOverlay&&overlay?.style){overlay.style.background='';overlay.style.boxShadow='';appliedOverlay='';}
 }
 function applyFallback(){
  const calm=state.reduced,fade=dynamic.fade,flash=calm?Math.min(.25,dynamic.flash):dynamic.flash,pulse=calm?0:dynamic.pulse,tension=dynamic.tension;
  let nextFilter='';
  if(fade<.995||flash>.01||pulse>.02){
   const b=Math.max(0,fade*(1-pulse*.14)+flash*.55);
   nextFilter=flash>.01?`brightness(${b.toFixed(3)}) saturate(${(1-flash*.35).toFixed(3)})`:`brightness(${b.toFixed(3)})`;
  }
  if(nextFilter!==appliedFilter&&renderer?.domElement?.style){renderer.domElement.style.filter=nextFilter;appliedFilter=nextFilter;}
  if(overlay?.style){
   const vig=pulse*.32+tension*.18,fc=final.uniforms.flashColor.value;
   const nextOverlay=(flash>.01||vig>.02)?`${flash.toFixed(3)}:${vig.toFixed(3)}:${fc.getHexString()}`:'';
   if(nextOverlay!==appliedOverlay){
    overlay.style.background=flash>.01?`rgba(${Math.round(fc.r*255)},${Math.round(fc.g*255)},${Math.round(fc.b*255)},${(flash*.45).toFixed(3)})`:'';
    overlay.style.boxShadow=vig>.02?`inset 0 0 ${Math.round(48+vig*90)}px rgba(0,0,0,${Math.min(.75,vig).toFixed(3)})`:'';
    appliedOverlay=nextOverlay;
   }
  }
 }
 function allocate(w,h){
  dispose(false);frame=new THREE.FramebufferTexture(w,h);frame.minFilter=frame.magFilter=THREE.LinearFilter;frame.generateMipmaps=false;
  const bScale=Math.min(1,480/Math.max(2,w>>2));
  const qw=Math.max(2,Math.round((w>>2)*bScale)),qh=Math.max(2,Math.round((h>>2)*bScale)),ew=Math.max(2,qw>>1),eh=Math.max(2,qh>>1);
  quarter=[target(qw,qh),target(qw,qh)];eighth=[target(ew,eh),target(ew,eh)];
 }
 function dispose(all=true){
  for(const t of [frame,...quarter,...eighth])t?.dispose();frame=null;quarter=[];eighth=[];
  if(all){clearFallback();placeholder.dispose();geometry.dispose();bright.dispose();blur.dispose();final.dispose();}
 }
 function draw(material,to){quad.material=material;renderer.setRenderTarget(to);renderer.render(scene,camera);}
 // Compile the three passes while the chapter is loading, not on the first
 // finished gameplay frame. Bloom passes draw into linear targets and the
 // grade draws to the screen, so each is compiled against the same kind of
 // target it will use and the cached program is reused.
 function warm(){
  if(warmed)return;warmed=true;
  const previous=renderer.getRenderTarget(),probe=target(2,2);
  try{
   renderer.initTexture(placeholder);
   bright.uniforms.tScene.value=frame||placeholder;
   blur.uniforms.tMap.value=quarter[0]?.texture||placeholder;
   final.uniforms.tScene.value=frame||placeholder;
   final.uniforms.tBloomA.value=quarter[0]?.texture||placeholder;
   final.uniforms.tBloomB.value=eighth[0]?.texture||placeholder;
   quad.material=bright;renderer.setRenderTarget(quarter[0]||probe);renderer.compile(scene,camera);
   quad.material=blur;renderer.compile(scene,camera);
   quad.material=final;renderer.setRenderTarget(null);renderer.compile(scene,camera);
  }catch(error){console.warn('Screen finish warm-up skipped:',error);}
  finally{renderer.setRenderTarget(previous);probe.dispose();}
 }
 async function warmAsync(w,h){
  if(failed||state.level==='off')return;
  renderer.getDrawingBufferSize(size);
  const tw=Math.max(2,(w||size.x)|0),th=Math.max(2,(h||size.y)|0);
  const previous=renderer.getRenderTarget(),autoClear=renderer.autoClear,shadowAuto=renderer.shadowMap.autoUpdate,shadowNeeds=renderer.shadowMap.needsUpdate,scissorTest=renderer.getScissorTest();
  renderer.getViewport(savedViewport);renderer.getScissor(savedScissor);
  try{
   if(!frame||frame.image.width!==tw||frame.image.height!==th)allocate(tw,th);
   renderer.initTexture(placeholder);renderer.initTexture(frame);
   for(const t of [...quarter,...eighth])renderer.initRenderTarget?.(t);
   bright.uniforms.tScene.value=frame;
   blur.uniforms.tMap.value=quarter[0].texture;
   final.uniforms.tScene.value=frame;
   final.uniforms.tBloomA.value=quarter[0].texture;
   final.uniforms.tBloomB.value=eighth[0].texture;
   final.uniforms.bloom.value=current.bloom*dynamic.bloomScale;
   if(!warmed){
    quad.material=bright;renderer.setRenderTarget(quarter[0]);await renderer.compileAsync(scene,camera);
    quad.material=blur;renderer.setRenderTarget(quarter[1]);await renderer.compileAsync(scene,camera);
    quad.material=final;renderer.setRenderTarget(null);await renderer.compileAsync(scene,camera);
    warmed=true;
   }
   // Submit 1x1 scissored real draws and a framebuffer copy when matching so
   // ANGLE/D3D11 finalizes all sampler + render-target PSOs during loading.
   renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
   if(size.x===tw&&size.y===th){renderer.setRenderTarget(null);renderer.copyFramebufferToTexture(frame);}
   draw(bright,quarter[0]);blurInto(quarter,quarter[0].texture);blurInto(eighth,quarter[0].texture);
   renderer.setRenderTarget(null);renderer.setViewport(0,0,1,1);renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
   quad.material=final;renderer.render(scene,camera);
  }catch(error){console.warn('Screen finish async warm-up skipped:',error);}
  finally{
   renderer.setRenderTarget(previous);renderer.setViewport(savedViewport);renderer.setScissor(savedScissor);renderer.setScissorTest(scissorTest);
   renderer.autoClear=autoClear;renderer.shadowMap.autoUpdate=shadowAuto;renderer.shadowMap.needsUpdate=shadowNeeds;
  }
 }
 if(state.level!=='off'&&!deferWarm)warm();
 function blurInto(pair,source){
  blur.uniforms.tMap.value=source;blur.uniforms.step.value.set(1/pair[0].width,0);draw(blur,pair[1]);
  blur.uniforms.tMap.value=pair[1].texture;blur.uniforms.step.value.set(0,1/pair[0].height);draw(blur,pair[0]);
 }
 const api={
  LOOKS,
  get level(){return failed?'off':state.level;},
  get applied(){return applied;},
  warmAsync,
  setLevel(next){if(!FINISH_LEVELS.includes(next))return;state.level=next;if(next!=='off'){clearFallback();if(!deferWarm)warm();}},
  setReduced(value){state.reduced=!!value;},
  setLook(change){Object.assign(current,change);applyLook();},
  // tension 0..1 deepens vignette and grain; pulse 0..1 is a heartbeat darkening;
  // flash 0..1 mixes toward a colour; fade 0..1 scales the whole image.
  setTension(v){dynamic.tension=Math.max(0,Math.min(1,v||0));},
  setPulse(v){dynamic.pulse=Math.max(0,Math.min(1,v||0));},
  setFlash(v,color){dynamic.flash=Math.max(0,Math.min(1,v||0));if(color!==undefined)final.uniforms.flashColor.value.set(color);},
  setFade(v){dynamic.fade=Math.max(0,Math.min(1,v??1));},
  setBloomScale(v){dynamic.bloomScale=Math.max(0,v??1);},
  // Call once per frame after the chapter has drawn to the screen (render
  // target null). seconds is any monotonic clock; it only animates the grain.
  // Read renderer.info for your own statistics before calling this.
  apply(seconds=performance.now()/1000){
   if(renderer.getRenderTarget())return false;
   if(failed||state.level==='off'){applyFallback();return false;}
   clearFallback();
   const autoClear=renderer.autoClear,shadowUpdate=renderer.shadowMap.autoUpdate,shadowNeeds=renderer.shadowMap.needsUpdate;
   renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
   try{
    renderer.getDrawingBufferSize(size);const w=Math.max(2,size.x|0),h=Math.max(2,size.y|0);
    if(!frame||frame.image.width!==w||frame.image.height!==h)allocate(w,h);
    renderer.copyFramebufferToTexture(frame);
    const u=final.uniforms,bloomOn=state.level==='high'&&current.bloom*dynamic.bloomScale>0;
    if(bloomOn){
     bright.uniforms.tScene.value=frame;draw(bright,quarter[0]);
     blurInto(quarter,quarter[0].texture);blurInto(eighth,quarter[0].texture);
     u.tBloomA.value=quarter[0].texture;u.tBloomB.value=eighth[0].texture;
    }
    u.bloom.value=bloomOn?current.bloom*dynamic.bloomScale:0;u.tScene.value=frame;
    const calm=state.reduced;
    u.vignette.value=current.vignette*(1+dynamic.tension*.45);u.grain.value=current.grain*(calm?.5:1+dynamic.tension*.8);
    u.grainScale.value=Math.max(1,Math.round((renderer.getPixelRatio?.()||globalThis.devicePixelRatio||1)*1.35));
    u.time.value=calm?0:seconds;u.pulse.value=calm?0:dynamic.pulse;u.flash.value=calm?Math.min(.25,dynamic.flash):dynamic.flash;u.fade.value=dynamic.fade;
    draw(final,null);applied++;
   }catch(error){failed=true;renderer.setRenderTarget(null);applyFallback();console.warn('Screen finish disabled:',error);}
   finally{renderer.autoClear=autoClear;renderer.shadowMap.autoUpdate=shadowUpdate;renderer.shadowMap.needsUpdate=shadowNeeds;}
   return true;
  },
  dispose,
 };
 return api;
}
