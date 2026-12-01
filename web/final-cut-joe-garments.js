// Rest-space detail stays sewn to the existing skinned surface in every pose.
// These masks describe established cuffs/hem/elbows/knees/lasted shoes; they do
// not add collision, change silhouettes or advance a separate animation clock.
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
float joeRib(float coord){float a=1.0-smoothstep(.25,.7,fwidth(coord));return .5+.5*cos(coord*6.2831853)*a;}
`;
export function joeGarmentFinish(name,{gloves=true}={}){
 if(name==='Sweater')return `
  float elbow=joeWear(vec3(.27,1.16,.18),vec3(.095,.105,.10));
  float cuff=joeWear(vec3(.225,1.075,-.085),vec3(.082,.072,.075));
  float cuffWelt=smoothstep(-.04,-.095,joeRest.z)*step(.13,abs(joeRest.x))*step(.96,joeRest.y)*(1.0- step(1.19,joeRest.y));
  float hem=(1.0-smoothstep(.97,1.015,joeRest.y))*smoothstep(.01,.12,joeRest.z);
  float ribs=mix(joeRib(joeRest.y/.0045),joeRib((atan(joeRestNormal.y,joeRestNormal.x)+3.14159)*.055),max(cuff,cuffWelt));
  diffuseColor.rgb*=1.0-.20*max(max(cuff,cuffWelt*.85),hem)+.07*ribs*max(max(cuff,cuffWelt),hem);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.78,.84,.72),cuffWelt*.45);
  float nap=dot(diffuseColor.rgb,vec3(.299,.587,.114));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(nap)*1.18,elbow*.34);
 `;
 if(name==='Skin')return gloves?`
  float handMask=smoothstep(-.062,-.098,joeRest.z)*step(.13,abs(joeRest.x))*step(.94,joeRest.y)*(1.0-step(1.19,joeRest.y));
  if(handMask>.001){
   float stitch=joeRib(joeRest.x/.006)*joeRib(joeRest.z/.006);
   float welt=(1.0-smoothstep(-.098,-.068,joeRest.z))*handMask;
   vec3 glove=mix(vec3(.30,.26,.18),vec3(.22,.19,.13),clamp(.5-.5*joeRestNormal.y,0.0,1.0))*(.94+.10*stitch);
   glove=mix(glove,vec3(.16,.21,.17),welt*.55);
   diffuseColor.rgb=mix(diffuseColor.rgb,glove,handMask*.92);
  }
 `:`
  float handMask=smoothstep(-.062,-.098,joeRest.z)*step(.13,abs(joeRest.x))*step(.94,joeRest.y)*(1.0-step(1.19,joeRest.y));
  if(handMask>.001){
   float dorsal=clamp(.5+.5*joeRestNormal.y,0.0,1.0);
   float knuckle=joeRib(joeRest.x/.017)*smoothstep(-.072,-.092,joeRest.z);
   diffuseColor.rgb*=mix(1.0,.91+.12*dorsal+.04*knuckle,handMask*.75);
  }
 `;
 if(name==='Trousers')return `
  float knee=joeWear(vec3(.11,.53,.30),vec3(.095,.14,.09));
  float hem=(1.0-smoothstep(.16,.205,joeRest.y));
  diffuseColor.rgb*=1.0+.13*knee-.13*hem;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.082,.045),hem*.12);
 `;
 if(name==='Leather')return `
  float toe=(1.0-smoothstep(.22,.285,joeRest.z))*smoothstep(.04,.075,joeRest.y);
  float heel=smoothstep(.39,.45,joeRest.z)*(1.0-smoothstep(.065,.105,joeRest.y));
  float edge=(1.0-smoothstep(.038,.062,joeRest.y));
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.32+vec3(.018,.011,.006),max(toe,heel)*.5);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.078,.047),edge*.24);
 `;
 return '';
}
