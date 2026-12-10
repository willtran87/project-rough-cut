import {LANES,SWALE,SECTORS,RIG,clamp} from './final-cut-course.js';
import {RIG_BANK} from './final-cut-rig.js?v=20261209-explosion-review';
import {AMBUSH_CORRIDOR_X} from './final-cut-route-layout.js';

const bands=[...LANES,SWALE.y];
export function restoreCutAreas(value){
 if(!Array.isArray(value))return [];
 let result=[];
 for(const a of value.slice(0,160)){
  if(!a)continue;
  if(a.axis==='seg'&&[a.ax,a.ay,a.bx,a.by].every(Number.isFinite)&&Math.hypot(a.bx-a.ax,a.by-a.ay)>.01){
   const w=Number.isFinite(a.w)&&a.w>0&&a.w<=RIG.halfWidth?{w:a.w}:{};
   result=mergeArea(result,{axis:'seg',ax:clamp(a.ax,-34,34),ay:clamp(a.ay,20,94),bx:clamp(a.bx,-34,34),by:clamp(a.by,20,94),...w});
  }else if((a.axis==='y'?Number.isFinite(a.x)&&Math.abs(a.x)<=28:Number.isFinite(a.y)&&a.y>=20&&a.y<=94)&&Number.isFinite(a.lo)&&Number.isFinite(a.hi)&&a.lo<a.hi){
   result=mergeArea(result,a.axis==='y'?{axis:'y',x:a.x,lo:clamp(a.lo,20,94),hi:clamp(a.hi,20,94)}:{y:a.y,lo:clamp(a.lo,-34,34),hi:clamp(a.hi,-34,34)});
  }
 }return result;
}
function segCoversPoint(a,px,py,margin){
 const dx=a.bx-a.ax,dy=a.by-a.ay,len2=dx*dx+dy*dy;if(len2<1e-9)return false;
 const t=clamp(((px-a.ax)*dx+(py-a.ay)*dy)/len2,0,1);
 return Math.hypot(px-(a.ax+dx*t),py-(a.ay+dy*t))<=margin;
}
function mergeArea(areas,next){
 const out=[];
 const nw=next.w??RIG.halfWidth;
 for(const a of areas){
  const aw=a.w??RIG.halfWidth;
  if(a.axis!=='seg'&&next.axis!=='seg'&&a.axis===next.axis&&a.x===next.x&&a.y===next.y&&a.lo<=next.hi+.0001&&a.hi>=next.lo-.0001){
   next={...next,lo:Math.min(a.lo,next.lo),hi:Math.max(a.hi,next.hi)};
  }else if(a.axis!=='seg'&&next.axis==='seg'&&!a.axis&&nw<=RIG.halfWidth&&Math.abs(next.ay-a.y)<=RIG.halfWidth-nw+.2&&Math.abs(next.by-a.y)<=RIG.halfWidth-nw+.2&&Math.min(next.ax,next.bx)>=a.lo-.2&&Math.max(next.ax,next.bx)<=a.hi+.2){
   // Already covered by a full horizontal mowed lane; absorb without adding a duplicate segment!
   return areas;
  }else if(a.axis==='seg'&&next.axis==='seg'&&aw>=nw&&segCoversPoint(a,next.ax,next.ay,aw-nw+.18)&&segCoversPoint(a,next.bx,next.by,aw-nw+.18)){
   return areas;
  }else if(a.axis==='seg'&&next.axis==='seg'&&Math.abs(aw-nw)<.12&&Math.hypot(a.bx-next.ax,a.by-next.ay)<1.35){
   const cx=next.bx-a.ax,cy=next.by-a.ay,clen=Math.hypot(cx,cy)||1;
   const dev=Math.abs((a.bx-a.ax)*cy-(a.by-a.ay)*cx)/clen;
   if(dev<.32){next={axis:'seg',ax:a.ax,ay:a.ay,bx:next.bx,by:next.by,...(next.w?{w:Math.max(aw,nw)}:{})};}
   else out.push({...a});
  }else out.push({...a});
 }
 out.push(next);return out.sort((a,b)=>(a.y??a.x??a.ay)-(b.y??b.x??b.ay)||(a.lo??a.ax)-(b.lo??b.ax));
}
export function mowManeuver(r,previousX,previousY,force=false){
 const j=r.rig;
 const anchorX=Number.isFinite(j.mowAnchorX)?j.mowAnchorX:previousX;
 const anchorY=Number.isFinite(j.mowAnchorY)?j.mowAnchorY:previousY;
 const moveLen=Math.hypot(j.x-anchorX,j.y-anchorY);
 if(!force&&moveLen<.95){
  j.mowAnchorX=anchorX;j.mowAnchorY=anchorY;
  return;
 }
 j.mowAnchorX=j.x;j.mowAnchorY=j.y;
 if(moveLen<.03)return;
 const wb=j.wingsBroken||0,wingScale=wb>=2?0:wb===1?.6:1;
 const w=Number((RIG.bodyHalfWidth+(RIG.halfWidth-RIG.bodyHalfWidth)*clamp(j.deployment||0,0,1)*wingScale).toFixed(1));
 const s=Math.sin(j.yaw),c=Math.cos(j.yaw),fwd=j.reverse?-.65:RIG_BANK.reelForward;
 const ax=clamp(anchorX+s*fwd,-34,34),ay=clamp(anchorY+c*fwd,20,94);
 const bx=clamp(j.x+s*fwd,-34,34),by=clamp(j.y+c*fwd,20,94);
 if(Math.hypot(bx-ax,by-ay)>.03){
  const prevLen=r.cutAreas?.length||0;
  r.cutAreas=mergeArea(r.cutAreas||[],{axis:'seg',ax,ay,bx,by,...(w<RIG.halfWidth-.05?{w}:{})});
  r.cutRevision=(r.cutRevision||0)+(r.cutAreas.length!==prevLen||force?1:1);
 }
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
