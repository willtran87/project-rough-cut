// Rest-space detail stays sewn to the existing skinned surface in every pose.
// Avoids periodic sine grids over textured wool/twill/hair so pixel-art maps never Moiré,
// while adding tailored seams, creases, anatomical shading, and derivative-safe cuff/welt detail.
export const JOE_GARMENT_VERTEX='varying vec3 joeRest; varying vec3 joeRestNormal;\n';
export const JOE_GARMENT_POSITION='joeRest=position;joeRestNormal=normal;';
export const JOE_GARMENT_FRAGMENT=`varying vec3 joeRest; varying vec3 joeRestNormal;
vec3 joeSkinSample(sampler2D skinTexture){
 vec3 n=joeRestNormal/max(length(joeRestNormal),1e-4);
 vec3 n2=n*n;vec3 w=n2*n2;w/=max(dot(w,vec3(1.0)),.0001);
 vec3 p=joeRest*4.0+vec3(.2);
 return texture2D(skinTexture,p.yz).rgb*w.x+texture2D(skinTexture,p.xz).rgb*w.y+texture2D(skinTexture,p.xy).rgb*w.z;
}
float joeWear(vec3 center,vec3 radius){vec3 p=vec3(abs(joeRest.x),joeRest.yz);vec3 d=(p-center)/radius;return exp(-dot(d,d)*2.0);}
float joeRib(float coord){float a=1.0-smoothstep(.22,.62,fwidth(coord));return .5+.5*cos(coord*6.2831853)*a;}
`;
export function joeGarmentFinish(name,{gloves=true,weathering=false}={}){
 const grimePatch='clamp(.5+.28*sin(floor(joeRest.x*160.)*.37+floor(joeRest.z*160.)*.23)+.22*cos(floor(joeRest.y*160.)*.41),0.0,1.0)';
 if(name==='Sweater')return `
  float elbow=joeWear(vec3(.27,1.16,.18),vec3(.095,.105,.10));
  float cuff=joeWear(vec3(.225,1.075,-.085),vec3(.082,.072,.075));
  float cuffWelt=smoothstep(-.04,-.095,joeRest.z)*step(.13,abs(joeRest.x))*step(.96,joeRest.y)*(1.0-step(1.19,joeRest.y));
  float hem=(1.0-smoothstep(.97,1.022,joeRest.y))*smoothstep(.01,.14,joeRest.z);
  float ribs=mix(joeRib(joeRest.y/.0045),joeRib((atan(joeRestNormal.y,joeRestNormal.x)+3.14159)*.055),max(cuff,cuffWelt));
  // Tailored armscye seam, subtle pectoral/sternum contour & under-arm/waist AO (no periodic Moire stripes)
  float armscye=exp(-pow((abs(joeRest.x)-.182)/.012,2.0))*smoothstep(1.22,1.30,joeRest.y)*(1.0-smoothstep(1.41,1.45,joeRest.y));
  float underArm=joeWear(vec3(.175,1.24,.16),vec3(.055,.075,.09));
  float sternumShade=exp(-pow(joeRest.x/.026,2.0))*smoothstep(1.06,1.26,joeRest.y)*(1.0-smoothstep(1.27,1.33,joeRest.y))*smoothstep(.22,.06,joeRest.z);
  float beltTuck=(1.0-smoothstep(.965,1.015,joeRest.y))*smoothstep(.945,.975,joeRest.y);
  diffuseColor.rgb*=1.0-.18*max(max(cuff,cuffWelt*.85),hem)+.07*ribs*max(max(cuff,cuffWelt),hem)-.09*armscye-.10*underArm-.045*sternumShade-.11*beltTuck;
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.78,.84,.72),cuffWelt*.45);
  float nap=dot(diffuseColor.rgb,vec3(.299,.587,.114));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(nap)*1.16,elbow*.30);
  ${weathering?`float swGrime=uJoeWeathering*max(cuffWelt*.52,hem*.44)*(.45+.55*${grimePatch});diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.058,.038),swGrime*.55);`:''}
 `;
 if(name==='SweaterRib')return `
  float ribTrim=joeRib((joeRest.x+joeRest.y+joeRest.z)/.0046);
  diffuseColor.rgb*=.92+.14*ribTrim;
 `;
 if(name==='Collar'||name==='ShirtCollar'||name==='CollarEdge')return `
  float placket=exp(-pow(joeRest.x/.006,2.0))*smoothstep(1.28,1.31,joeRest.y)*(1.0-smoothstep(1.40,1.44,joeRest.y));
  float neckAO=1.0-smoothstep(1.30,1.38,joeRest.y);
  diffuseColor.rgb*=1.0-.08*placket-.06*neckAO;
 `;
 if(name==='Skin')return gloves?`
  float handMask=smoothstep(-.062,-.098,joeRest.z)*step(.13,abs(joeRest.x))*step(.94,joeRest.y)*(1.0-step(1.19,joeRest.y));
  float stitch=joeRib(joeRest.x/.006)*joeRib(joeRest.z/.006);
  float welt=(1.0-smoothstep(-.098,-.068,joeRest.z))*handMask;
  vec3 glove=mix(vec3(.30,.26,.18),vec3(.22,.19,.13),clamp(.5-.5*joeRestNormal.y,0.0,1.0))*(.94+.10*stitch);
  glove=mix(glove,vec3(.16,.21,.17),welt*.55);
  ${weathering?'glove*=1.0-.22*uJoeWeathering;':''}
  diffuseColor.rgb=mix(diffuseColor.rgb,glove,handMask*.92);
 `:`
  float handMask=smoothstep(-.062,-.098,joeRest.z)*step(.13,abs(joeRest.x))*step(.94,joeRest.y)*(1.0-step(1.19,joeRest.y));
  float dorsal=clamp(.5+.5*joeRestNormal.y,0.0,1.0);
  float knuckle=joeRib(joeRest.x/.016)*smoothstep(-.070,-.094,joeRest.z);
  float warmRim=1.0-abs(joeRestNormal.z);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.04,.97,.94),warmRim*.20);
  diffuseColor.rgb*=mix(1.0,.91+.12*dorsal+.045*knuckle,handMask*.80);
 `;
 if(name==='Face')return `
  float browShadow=exp(-pow((joeRest.y-1.635)/.018,2.0))*smoothstep(.04,-.02,joeRest.z);
  float jawShade=smoothstep(1.535,1.475,joeRest.y)*(.4+.6*abs(joeRest.x)/.09);
  float skinWarm=clamp(1.0-abs(joeRestNormal.z),0.0,1.0);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.96,.93),skinWarm*.16);
  diffuseColor.rgb*=1.0-.055*browShadow-.055*jawShade;
 `;
 if(name==='Hair')return `
  float crownLift=smoothstep(1.62,1.76,joeRest.y);
  float templeShade=smoothstep(.075,.108,abs(joeRest.x))*(1.0-smoothstep(1.66,1.74,joeRest.y));
  diffuseColor.rgb*=(.86+.20*crownLift)*(1.0-.12*templeShade);
 `;
 if(name==='Trousers')return `
  float knee=joeWear(vec3(.11,.53,.30),vec3(.095,.14,.09));
  float hem=(1.0-smoothstep(.16,.205,joeRest.y));
  // Tailored front trouser press crease, slanted side-pocket welt & inner-seam AO
  float legCenter=abs(joeRest.x)-.108;
  float frontFace=smoothstep(.355,.265,joeRest.z)*smoothstep(.19,.24,joeRest.y)*(1.0-smoothstep(.88,.94,joeRest.y));
  float pressCrease=(exp(-pow(legCenter/.008,2.0))*.085-exp(-pow((legCenter-.012)/.009,2.0))*.055)*frontFace;
  float pocketLine=exp(-pow((abs(joeRest.x)-.162+(joeRest.y-.88)*.28)/.006,2.0))*smoothstep(.81,.83,joeRest.y)*(1.0-smoothstep(.92,.94,joeRest.y))*smoothstep(.38,.29,joeRest.z);
  float inseamAO=exp(-pow(abs(joeRest.x)/.045,2.0))*smoothstep(.45,.86,joeRest.y);
  diffuseColor.rgb*=1.0+pressCrease-.10*pocketLine-.08*inseamAO+.12*knee-.13*hem;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.082,.045),hem*.12);
  ${weathering?`float legSplash=(1.0-smoothstep(.16,.38+.14*uJoeWeathering,joeRest.y))*(.38+.62*${grimePatch});diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.058,.048,.030),clamp(uJoeWeathering*legSplash*.62,0.0,.52));`:''}
 `;
 if(name==='Leather')return `
  float toe=(1.0-smoothstep(.22,.285,joeRest.z))*smoothstep(.04,.075,joeRest.y);
  float heel=smoothstep(.39,.45,joeRest.z)*(1.0-smoothstep(.065,.105,joeRest.y));
  float edge=(1.0-smoothstep(.038,.062,joeRest.y));
  float weltStitch=joeRib((joeRest.x+joeRest.z)/.0075)*exp(-pow((joeRest.y-.045)/.007,2.0));
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.34+vec3(.020,.012,.007),max(toe,heel)*.52);
  diffuseColor.rgb+=vec3(.032,.025,.016)*weltStitch;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.078,.047),edge*.24);
  ${weathering?`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.050,.032),clamp(uJoeWeathering*edge*.58,0.0,.48));`:''}
 `;
 if(name==='BeltLeather')return `
  float border=exp(-pow((abs(joeRest.y)-.015)/.0035,2.0));
  diffuseColor.rgb*=.94+.10*border;
 `;
 if(name==='Brass')return `
  diffuseColor.rgb*=1.02;
 `;
 return '';
}
