// Rest-space detail stays sewn to the existing skinned surface in every pose.
// Avoids periodic sine grids over textured wool/twill/hair so pixel-art maps never Moiré,
// while adding tailored seams, creases, anatomical shading, and derivative-safe cuff/welt detail.
export const JOE_GARMENT_VERTEX='varying vec3 joeRest; varying vec3 joeRestNormal;\n';
export const JOE_GARMENT_POSITION='joeRest=position;joeRestNormal=normal;';
export const JOE_BLOAT_VERTEX='uniform float uJoeBloat;\n';
export const JOE_BLOAT_POSITION=`if(uJoeBloat>0.0001){
 float jbWave=sin(position.y*22.0+uJoeBloat*19.0)*cos(position.x*19.0-uJoeBloat*14.0)+.55*sin((position.z+position.y)*31.0+uJoeBloat*25.0);
 float jbBelly=exp(-pow((position.y-1.12)/.28,2.0));
 float jbCheek=exp(-pow((position.y-1.58)/.08,2.0));
 float jbLimb=smoothstep(.22,.85,position.y)*(1.0-smoothstep(1.45,1.70,position.y));
 float jbAmp=uJoeBloat*(.022+.125*jbBelly+.042*jbCheek+.038*jbLimb)*(.78+.30*jbWave);
 vec3 jbOut=normalize(normal+vec3(position.x*1.2,0.0,(position.z-.22)*1.2)+vec3(1e-5));
 transformed+=jbOut*jbAmp;
}`;
export const JOE_GARMENT_FRAGMENT=`varying vec3 joeRest; varying vec3 joeRestNormal;
vec3 joeSkinSample(sampler2D skinTexture){
 vec3 n=joeRestNormal/max(length(joeRestNormal),1e-4);
 vec3 n2=n*n;vec3 w=n2*n2;w/=max(dot(w,vec3(1.0)),.0001);
 vec3 p=joeRest*4.0+vec3(.2);
 return texture2D(skinTexture,p.yz).rgb*w.x+texture2D(skinTexture,p.xz).rgb*w.y+texture2D(skinTexture,p.xy).rgb*w.z;
}
float joeWear(vec3 center,vec3 radius){vec3 p=vec3(abs(joeRest.x),joeRest.yz);vec3 d=(p-center)/radius;return exp(-dot(d,d)*2.0);}
float joeRib(float coord){float a=1.0-smoothstep(.22,.62,fwidth(coord));return .5+.5*cos(coord*6.2831853)*a;}
float joeStitch(float along,float across,float halfW){
 float line=exp(-pow(across/halfW,2.0));
 float dash=joeRib(along);
 return line*(.35+.65*dash);
}
`;
export const JOE_BLOAT_FRAGMENT='';
export function joeGarmentFinish(name,{gloves=true,weathering=false,bloat=false}={}){
 const grimePatch='clamp(.5+.28*sin(floor(joeRest.x*160.)*.37+floor(joeRest.z*160.)*.23)+.22*cos(floor(joeRest.y*160.)*.41),0.0,1.0)';
 if(name==='Sweater')return `
  float elbow=joeWear(vec3(.27,1.16,.18),vec3(.095,.105,.10));
  float cuff=joeWear(vec3(.225,1.075,-.085),vec3(.082,.072,.075));
  float cuffWelt=smoothstep(-.04,-.095,joeRest.z)*step(.13,abs(joeRest.x))*step(.96,joeRest.y)*(1.0-step(1.19,joeRest.y));
  float hem=(1.0-smoothstep(.97,1.022,joeRest.y))*smoothstep(.01,.14,joeRest.z);
  float ribs=mix(joeRib(joeRest.y/.0045),joeRib((atan(joeRestNormal.y,joeRestNormal.x)+3.14159)*.055),max(cuff,cuffWelt));
  // Derivative-clamped fine commando-knit vertical wale across the sweater body (vanishes smoothly before Moire)
  float knitWale=(joeRib(joeRest.x/.0058)-.5)*.055*(1.0-max(cuffWelt,hem));
  // Tailored armscye seam, commando shoulder-patch twill, chest pocket stitch, pectoral/scapula contour & waist AO
  float armscye=exp(-pow((abs(joeRest.x)-.182)/.011,2.0))*smoothstep(1.22,1.30,joeRest.y)*(1.0-smoothstep(1.41,1.45,joeRest.y));
  float shoulderPatch=smoothstep(1.34,1.365,joeRest.y)*step(.062,abs(joeRest.x))*(1.0-step(.215,abs(joeRest.x)))*(1.0-smoothstep(.22,.26,joeRest.z));
  float shoulderStitch=joeStitch(joeRest.x/.0065,joeRest.z-.155,.0065)*smoothstep(1.37,1.41,joeRest.y)*step(.065,abs(joeRest.x))*(1.0-step(.20,abs(joeRest.x)));
  float pocketSeam=joeStitch(joeRest.y/.0055,abs(joeRest.x-.078)-.025,.0032)*step(1.215,joeRest.y)*(1.0-step(1.265,joeRest.y))*smoothstep(.14,.06,joeRest.z);
  float underArm=joeWear(vec3(.175,1.24,.16),vec3(.055,.075,.09));
  float sternumShade=exp(-pow(joeRest.x/.024,2.0))*smoothstep(1.06,1.26,joeRest.y)*(1.0-smoothstep(1.27,1.34,joeRest.y))*smoothstep(.22,.06,joeRest.z);
  float spineShade=exp(-pow(joeRest.x/.022,2.0))*smoothstep(1.06,1.36,joeRest.y)*smoothstep(.28,.38,joeRest.z);
  float beltTuck=(1.0-smoothstep(.965,1.015,joeRest.y))*smoothstep(.945,.975,joeRest.y);
  diffuseColor.rgb*=1.0+knitWale-.065*shoulderPatch+.04*pocketSeam-.18*max(max(cuff,cuffWelt*.85),hem)+.075*ribs*max(max(cuff,cuffWelt),hem)-.095*armscye+.045*shoulderStitch-.105*underArm-.048*sternumShade-.055*spineShade-.115*beltTuck;
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.78,.84,.72),cuffWelt*.45);
  float nap=dot(diffuseColor.rgb,vec3(.299,.587,.114));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(nap)*1.16,elbow*.30);
  ${weathering?`float swGrime=uJoeWeathering*max(cuffWelt*.56,max(hem*.46,elbow*.38))*(.45+.55*${grimePatch});diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.054,.034),swGrime*.58);float swGrass=step(.86,sin(floor(joeRest.x*220.0)*12.7+floor(joeRest.y*220.0)*7.3+floor(joeRest.z*220.0)*5.1))*max(cuffWelt,max(hem,elbow))*smoothstep(.35,.9,uJoeWeathering);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.54,.19),swGrass*.65);`:''}
 `;
 if(name==='SweaterRib')return `
  float ribTrim=joeRib((joeRest.x+joeRest.y+joeRest.z)/.0044);
  diffuseColor.rgb*=.90+.17*ribTrim;
 `;
 if(name==='Collar'||name==='ShirtCollar'||name==='CollarEdge')return `
  float placket=exp(-pow(joeRest.x/.006,2.0))*smoothstep(1.28,1.31,joeRest.y)*(1.0-smoothstep(1.40,1.44,joeRest.y));
  float collarStitch=joeStitch((joeRest.x+joeRest.y)/.005,abs(joeRest.y-1.392)-.038,.0032)*step(.02,abs(joeRest.x));
  float neckAO=1.0-smoothstep(1.30,1.38,joeRest.y);
  diffuseColor.rgb*=1.0-.085*placket+.035*collarStitch-.065*neckAO;
 `;
 if(name==='Skin')return gloves?`
  float handMask=smoothstep(-.062,-.098,joeRest.z)*step(.13,abs(joeRest.x))*step(.94,joeRest.y)*(1.0-step(1.19,joeRest.y));
  float stitch=joeRib(joeRest.x/.006)*joeRib(joeRest.z/.006);
  float fingerSeam=joeStitch(joeRest.z/.005,mod(abs(joeRest.x),.014)-.007,.0018)*smoothstep(-.098,-.122,joeRest.z)*handMask;
  float palmPatch=clamp(.5-.5*joeRestNormal.y,0.0,1.0)*smoothstep(-.078,-.108,joeRest.z)*handMask;
  float knuckleFold=joeRib(joeRest.x/.015)*exp(-pow((joeRest.z+.088)/.012,2.0))*handMask;
  float welt=(1.0-smoothstep(-.098,-.068,joeRest.z))*handMask;
  vec3 glove=mix(vec3(.31,.265,.185),vec3(.20,.17,.115),palmPatch)*(.93+.10*stitch+.07*knuckleFold-.08*fingerSeam);
  glove=mix(glove,vec3(.16,.21,.17),welt*.55);
  ${weathering?'glove*=1.0-.22*uJoeWeathering;':''}
  diffuseColor.rgb=mix(diffuseColor.rgb,glove,handMask*.92);
 `:`
  float handMask=smoothstep(-.062,-.098,joeRest.z)*step(.13,abs(joeRest.x))*step(.94,joeRest.y)*(1.0-step(1.19,joeRest.y));
  float dorsal=clamp(.5+.5*joeRestNormal.y,0.0,1.0);
  float knuckle=joeRib(joeRest.x/.016)*smoothstep(-.070,-.094,joeRest.z);
  float tendon=joeRib(joeRest.x/.011)*exp(-pow((joeRest.z+.068)/.016,2.0))*dorsal;
  float warmRim=1.0-abs(joeRestNormal.z);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.06,.96,.92),warmRim*.24);
  diffuseColor.rgb*=mix(1.0,.90+.13*dorsal+.05*knuckle+.03*tendon,handMask*.82);
 `;
 if(name==='Face')return `
  float browShadow=exp(-pow((joeRest.y-1.635)/.018,2.0))*smoothstep(.04,-.02,joeRest.z);
  float browFurrow=joeRib(joeRest.y/.0055)*exp(-pow((joeRest.y-1.652)/.012,2.0))*exp(-pow(joeRest.x/.042,2.0))*smoothstep(.03,-.02,joeRest.z);
  float noseLift=exp(-pow(joeRest.x/.011,2.0))*smoothstep(1.575,1.622,joeRest.y)*(1.0-smoothstep(1.625,1.642,joeRest.y))*smoothstep(.03,-.025,joeRest.z);
  float nasoShade=exp(-pow((abs(joeRest.x)-.030)/.0075,2.0))*exp(-pow((joeRest.y-1.556)/.024,2.0))*smoothstep(.035,-.015,joeRest.z);
  float jawShade=smoothstep(1.538,1.475,joeRest.y)*(.38+.62*abs(joeRest.x)/.09);
  float stubble=smoothstep(1.562,1.505,joeRest.y)*smoothstep(.055,-.01,joeRest.z)*(.5+.5*sin(floor(joeRest.x*340.0)*1.7+floor(joeRest.y*340.0)*2.3));
  float earConcha=exp(-pow((joeRest.y-1.588)/.024,2.0))*exp(-pow((joeRest.z-.102)/.018,2.0))*smoothstep(.076,.094,abs(joeRest.x));
  float skinWarm=clamp(1.0-abs(joeRestNormal.z),0.0,1.0);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.06,.955,.92),skinWarm*.18);
  diffuseColor.rgb*=1.0-.065*browShadow-.032*browFurrow+.042*noseLift-.048*nasoShade-.065*jawShade-.038*stubble-.11*earConcha;
 `;
 if(name==='Hair')return `
  float crownLift=smoothstep(1.62,1.76,joeRest.y);
  float templeShade=smoothstep(.075,.108,abs(joeRest.x))*(1.0-smoothstep(1.66,1.74,joeRest.y));
  float strand=(joeRib((joeRest.x*1.15+joeRest.z*.45)/.009)-.5)*.065;
  diffuseColor.rgb*=(.86+.21*crownLift+strand)*(1.0-.125*templeShade);
 `;
 if(name==='Trousers')return `
  float knee=joeWear(vec3(.11,.53,.30),vec3(.095,.14,.09));
  float hem=(1.0-smoothstep(.16,.208,joeRest.y));
  // Derivative-safe diagonal work-trouser twill + tailored front press crease, felled outseam & slanted pocket welt
  float twill=(joeRib((joeRest.x+joeRest.y*.85+joeRest.z)/.0052)-.5)*.045;
  float legCenter=abs(joeRest.x)-.108;
  float frontFace=smoothstep(.355,.265,joeRest.z)*smoothstep(.19,.24,joeRest.y)*(1.0-smoothstep(.88,.94,joeRest.y));
  float pressCrease=(exp(-pow(legCenter/.008,2.0))*.092-exp(-pow((legCenter-.012)/.009,2.0))*.058)*frontFace;
  float pocketLine=exp(-pow((abs(joeRest.x)-.162+(joeRest.y-.88)*.28)/.006,2.0))*smoothstep(.81,.83,joeRest.y)*(1.0-smoothstep(.92,.94,joeRest.y))*smoothstep(.38,.29,joeRest.z);
  float outseam=joeStitch(joeRest.y/.006,joeRest.z-.358,.0065)*smoothstep(.155,.185,abs(joeRest.x))*smoothstep(.20,.24,joeRest.y)*(1.0-smoothstep(.91,.95,joeRest.y));
  float kneeCrease=exp(-pow((joeRest.y-.525)/.022,2.0))*smoothstep(.36,.43,joeRest.z)*(joeRib((joeRest.y+abs(joeRest.x)*.35)/.013)-.5)*.09;
  float inseamAO=exp(-pow(abs(joeRest.x)/.045,2.0))*smoothstep(.45,.86,joeRest.y);
  diffuseColor.rgb*=1.0+twill+pressCrease-.105*pocketLine-.055*outseam+kneeCrease-.085*inseamAO+.12*knee-.135*hem;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.082,.045),hem*.14);
  ${weathering?`float legSplash=(1.0-smoothstep(.16,.42+.18*uJoeWeathering,joeRest.y)+knee*.55)*(0.38+0.62*${grimePatch});diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.045,.028),clamp(uJoeWeathering*legSplash*.64,0.0,.56));float trGrass=step(.84,sin(floor(joeRest.x*210.0)*11.3+floor(joeRest.y*210.0)*8.9+floor(joeRest.z*210.0)*6.7))*clamp(legSplash,0.0,1.0)*smoothstep(.3,.9,uJoeWeathering);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.58,.20),trGrass*.72);`:''}
 `;
 if(name==='Leather')return `
  float toe=(1.0-smoothstep(.22,.285,joeRest.z))*smoothstep(.04,.075,joeRest.y);
  float heel=smoothstep(.39,.45,joeRest.z)*(1.0-smoothstep(.065,.105,joeRest.y));
  float edge=(1.0-smoothstep(.038,.062,joeRest.y));
  float toeCapSeam=exp(-pow((joeRest.z-.242)/.0045,2.0))*smoothstep(.042,.058,joeRest.y)*(1.0-smoothstep(.092,.108,joeRest.y));
  float weltStitch=joeRib((joeRest.x+joeRest.z)/.0072)*exp(-pow((joeRest.y-.045)/.007,2.0));
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.36+vec3(.022,.013,.007),max(toe,heel)*.54);
  diffuseColor.rgb*=1.0-.11*toeCapSeam;
  diffuseColor.rgb+=vec3(.034,.027,.017)*weltStitch;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.078,.047),edge*.24);
  ${weathering?`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.060,.048,.030),clamp(uJoeWeathering*edge*.64,0.0,.54));float btGrass=step(.82,sin(floor(joeRest.x*240.0)*9.7+floor(joeRest.z*240.0)*13.1))*edge*smoothstep(.25,.85,uJoeWeathering);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.60,.21),btGrass*.70);`:''}
 `;
 if(name==='TrouserPatch')return `
  float pTwill=(joeRib((joeRest.x+joeRest.y*.85+joeRest.z)/.0048)-.5)*.06;
  diffuseColor.rgb*=.94+pTwill;
 `;
 if(name==='GloveLeather')return `
  float gGrain=(joeRib(joeRest.x/.0055)*joeRib(joeRest.y/.0055)-.25)*.08;
  diffuseColor.rgb*=.96+gGrain;
 `;
 if(name==='BeltLeather')return `
  float border=exp(-pow((abs(joeRest.y)-.015)/.0032,2.0));
  float beltStitch=joeStitch((joeRest.x+joeRest.z)/.0055,abs(joeRest.y)-.0135,.0024);
  diffuseColor.rgb*=.93+.08*border+.07*beltStitch;
 `;
 if(name==='Brass')return `
  diffuseColor.rgb*=1.04;
 `;
 return '';
}
