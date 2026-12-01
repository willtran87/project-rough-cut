// Capture facts once. Presentation never advances or repositions the encounter.
export function capturePresentation(r,contact){
 const j=r.rig,p=r.player,s=Math.sin(j.yaw),c=Math.cos(j.yaw);
 const side=(p.x-j.x)*c-(p.y-j.y)*s;
 const kind=contact?.kind||'chassis',cutting=kind==='cutting-bank';
 return {kind,part:contact?.id,title:cutting?'Caught in the cut':kind==='wheel'?'Caught under the wheel':'Caught by the rig',
  cause:cutting?'The deployed cutting bank reached you.':kind==='wheel'?'A wheel reached you beside the central vehicle.':'The rig’s central chassis reached you.',
  advice:cutting?(p.crouch?'Crouching in open grass or behind wooden cover cannot stop the reels—duck inside a sunken sand bunker or cross behind the pass toward stone shelter.':'Crouch inside a sunken sand bunker to let the cutting wings pass overhead, or cross behind his wake toward stone shelter.'):'The central tractor and wheels crush open ground and sand alike. Give the chassis room, watch his backup alarm, and use solid stone shelter.',
  phase:j.phase,side:side<0?-1:1,rig:{x:j.x,y:j.y,yaw:j.yaw},player:{x:p.x,y:p.y,crouch:!!p.crouch}};
}

export function defeatView(f){
 const j=f.rig,s=Math.sin(j.yaw),c=Math.cos(j.yaw),side=f.side;
 const point=(forward,lateral,height)=>({x:j.x+s*forward+c*lateral,y:height,z:-j.y-c*forward+s*lateral});
 return {eye:point(8,side*(f.kind==='cutting-bank'?8:6),4.5),target:point(0,side*(f.kind==='cutting-bank'?1.8:.5),1)};
}
