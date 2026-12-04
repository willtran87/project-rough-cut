// Shared GLSL for standing water on the championship grounds: a pixel-stepped
// ripple normal, a night-sky Fresnel reflection, and broken reflections of the
// four floodlight banks and the moon. Presentation only: it reads a lit colour
// and returns one. `flood` is the live floodlight wash (0 during a blackout).
import {FLOOD_MASTS} from './final-cut-atmosphere.js';

const mast=m=>`vec3(${m.x.toFixed(1)},10.2,${(-m.y).toFixed(1)})`;
export const WATER_SHEEN_GLSL=`
const vec3 FC_MASTS[4]=vec3[4](${FLOOD_MASTS.map(mast).join(',')});
vec2 fcWaterRipple(vec3 world,float time){
 vec2 cell=floor(world.xz*9.)/9.;
 return vec2(sin(cell.x*5.3+time*1.6+sin(cell.y*3.1+time*.5)*1.5),sin(cell.y*6.1-time*1.25+cell.x*2.3))*.05;
}
vec3 fcWaterSheen(vec3 lit,vec3 world,vec2 ripple,float flood){
 vec3 eye=cameraPosition-world;float dist=max(length(eye),1e-4);vec3 e=eye/dist;
 vec3 n=normalize(vec3(ripple.x,1.,ripple.y));
 float facing=max(dot(n,e),0.),fres=1.-facing;fres*=fres*fres;
 vec3 r=reflect(-e,n);
 vec3 sky=mix(vec3(.080,.185,.200),vec3(.016,.038,.062),smoothstep(0.,.5,r.y));
 vec3 c=mix(lit,sky,.20+.72*fres);
 for(int i=0;i<4;i++){
  vec3 toLamp=FC_MASTS[i]-world;float d=max(length(toLamp),1e-4),s=max(dot(r,toLamp/d),0.),s2=s*s,s8=s2*s2*s2*s2,s64=s8*s8*s8*s8*s8*s8*s8*s8;
  c+=vec3(1.,.90,.64)*flood*(s64*s64*1.4+s8*s8*s8*.16)*smoothstep(90.,40.,d);
 }
 float moon=max(dot(r,vec3(-.341,.341,-.876)),0.);moon*=moon;moon*=moon;moon*=moon;moon*=moon;moon*=moon;moon*=moon;
 c+=vec3(.42,.58,.66)*moon*moon*.9;
 return c;
}
`;
