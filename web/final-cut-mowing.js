import {LANES,SWALE,SECTORS,RIG,clamp,isCut} from './final-cut-course.js';
import {RIG_BANK} from './final-cut-rig.js?v=20261204-transitions';
import {AMBUSH_CORRIDOR_X} from './final-cut-route-layout.js';

const bands=[...LANES,SWALE.y];
export function restoreCutAreas(value){
 if(!Array.isArray(value))return [];
 let result=[];
 for(const a of value.slice(0,32)){
  if(!a)continue;
  if(a.axis==='seg'&&[a.ax,a.ay,a.bx,a.by].every(Number.isFinite)&&Math.hypot(a.bx-a.ax,a.by-a.ay)>.01){
   result=mergeArea(result,{axis:'seg',ax:clamp(a.ax,-34,34),ay:clamp(a.ay,20,94),bx:clamp(a.bx,-34,34),by:clamp(a.by,20,94)});
  }else if((a.axis==='y'?Number.isFinite(a.x)&&Math.abs(a.x)<=28:Number.isFinite(a.y)&&a.y>=20&&a.y<=94)&&Number.isFinite(a.lo)&&Number.isFinite(a.hi)&&a.lo<a.hi){
   result=mergeArea(result,a.axis==='y'?{axis:'y',x:a.x,lo:clamp(a.lo,20,94),hi:clamp(a.hi,20,94)}:{y:a.y,lo:clamp(a.lo,-34,34),hi:clamp(a.hi,-34,34)});
  }
 }return result;
}
function mergeArea(areas,next){
 const out=[];
 for(const a of areas){
  if(a.axis!=='seg'&&next.axis!=='seg'&&a.axis===next.axis&&a.x===next.x&&a.y===next.y&&a.lo<=next.hi+.0001&&a.hi>=next.lo-.0001){next={...next,lo:Math.min(a.lo,next.lo),hi:Math.max(a.hi,next.hi)};}
  else if(a.axis==='seg'&&next.axis==='seg'&&Math.hypot(a.bx-next.ax,a.by-next.ay)<.6&&Math.abs((a.bx-a.ax)*(next.by-next.ay)-(a.by-a.ay)*(next.bx-next.ax))<.05){next={axis:'seg',ax:a.ax,ay:a.ay,bx:next.bx,by:next.by};}
  else out.push({...a});
 }
 out.push(next);return out.sort((a,b)=>(a.y??a.x??a.ay)-(b.y??b.x??b.ay)||(a.lo??a.ax)-(b.lo??b.ax));
}
// Preserve the actual reels' swept interval, including the central reel, so
// even a low render rate cannot leave uncut gaps.
export function mow(r,previousX,previousY=r.rig.y){
 const j=r.rig,angled=j.attack&&j.attack.axis==='seg',vertical=j.attack?.axis==='y';
 const near=RIG_BANK.reelForward-RIG_BANK.reelRadius,far=RIG_BANK.reelForward+RIG_BANK.reelRadius;
 if(angled){
  const s=Math.sin(j.yaw),c=Math.cos(j.yaw);
  r.cutAreas=mergeArea(r.cutAreas||[],{axis:'seg',ax:previousX+s*near,ay:previousY+c*near,bx:j.x+s*far,by:j.y+c*far});
 }else{
  const previous=vertical?previousY:previousX,current=vertical?j.y:j.x;
  const apronEdge=!vertical&&Math.abs(previous)>=21.4?Math.sign(previous)*24.6:previous+j.direction*near;
  const endEdge=!vertical&&Math.abs(current)>=21.4?Math.sign(current)*24.6:current+j.direction*far;
  const points=[apronEdge,previous+j.direction*near,previous+j.direction*far,current+j.direction*near,current+j.direction*far,endEdge];
  r.cutAreas=mergeArea(r.cutAreas||[],{...(vertical?{axis:'y',x:j.x}:{y:j.y}),lo:Math.min(...points),hi:Math.max(...points)});
 }
 r.cutRevision=(r.cutRevision||0)+1;
 const completed=[];
 for(const s of SECTORS)if(!r.cut.includes(s.id)&&r.cutAreas.some(a=>a.axis!=='seg'&&a.axis!=='y'&&Math.abs(a.y-s.y)+s.d/2<=RIG.halfWidth&&a.lo<=s.x-s.w/2&&a.hi>=s.x+s.w/2)){r.cut.push(s.id);completed.push(s.id);}
 return completed;
}
export function roughRemaining(r){
 return SECTORS.map(s=>({id:s.id,standing:!r.cut.includes(s.id),cutAtCenter:isCut(r,s)}));
}
