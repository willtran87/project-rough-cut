import {RIG,MOVEMENT,lineClear,refuge,inPotBunker} from './final-cut-course.js';
import {middleCoverWarning} from './final-cut-crossings.js';
import {selectGameplayMessage} from './message-presentation.js';
import {announcementCaption} from './final-cut-announcement.js';
import {ambushTell,wetFooting,AMBUSH} from './final-cut-ambush.js?v=20261209-explosion-review';
import {wingsBrokenCount} from './final-cut-rig.js?v=20261209-explosion-review';

export function cutWarningSeconds(r,side=0){
 const speed=r.player.focus?MOVEMENT.listen:r.player.crouch?MOVEMENT.crouch:MOVEMENT.walk;
 const wb=wingsBrokenCount(r.rig);
 const halfSpan=wb>=2?1.95:wb===1?(side<0?1.95:RIG.halfWidth):RIG.halfWidth;
 return Math.max(2,(Math.max(0,halfSpan+.3-Math.abs(side))+.2)/speed+.55);
}

export function approachingCut(r){
 const j=r.rig,p=r.player;
 if(r.mode!=='playing'||r.won||refuge(p))return false;
 if(j.phase==='reverse-warn'||j.phase==='reverse'){
  const dx=p.x-j.x,dy=p.y-j.y,s=Math.sin(j.yaw),c=Math.cos(j.yaw);
  const forward=dx*s+dy*c,side=dx*c-dy*s;
  return forward<-1.2&&forward>-12&&Math.abs(side)<2.6&&lineClear(p,j);
 }
 const wb=wingsBrokenCount(j);
 if(j.phase!=='pass'||(wb<2&&j.deployment<=.98))return false;
 const bunker=inPotBunker(p);
 if(bunker&&p.crouch&&j.bunkerFlush!==bunker.id)return false;
 const dx=p.x-j.x,dy=p.y-j.y,s=Math.sin(j.yaw),c=Math.cos(j.yaw);
 const forward=dx*s+dy*c,side=dx*c-dy*s;
 const minSide=-(wb>=1?2.15:RIG.halfWidth+.3),maxSide=wb>=2?2.15:RIG.halfWidth+.3;
 return forward>-(RIG.halfLength+.3)&&forward<RIG.halfLength+.3+(j.attack?AMBUSH.cutSpeed*(1+.13*(r.stage||0)):RIG.speed)*cutWarningSeconds(r,side)&&
  side>minSide&&side<maxSide&&lineClear(p,j);
}

export function finalCutMessages(r,preferences){
 const urgent=approachingCut(r),bunker=inPotBunker(r.player),reversing=r.rig.phase==='reverse-warn'||r.rig.phase==='reverse';
 const bunkerHint=bunker&&!r.player.crouch&&!r.won?'Inside sand bunker — hold Crouch to duck beneath the spinning cutting wings!':'';
 const message=selectGameplayMessage([
  {kind:'danger',priority:100,text:urgent?(reversing?'Backup alarm! Move clear behind Joe’s reversing tractor!':bunker&&!r.player.crouch?'Crouch now in the sand bunker so the blades pass overhead!':'Cutting pass approaching. Move off the cutting strip or duck into a sand bunker.'):''},
  {kind:'warning',priority:95,text:ambushTell(r)?`Reeds shaking to the ${r.rig.attack.entry}! Move across his approach or duck into sand.`:''},
  {kind:'warning',priority:80,text:middleCoverWarning(r)?'Middle rough is next. Leave the strip before the reels reach it; use the dry bank.':''},
  {kind:'event',priority:65,text:bunkerHint},
  {kind:'event',priority:60,text:r.messageTime>0&&(r.message!==r.messageDescriptive||preferences.soundCaptions)?r.message:''},
  {kind:'warning',priority:55,text:wetFooting(r)?'Saturated turf slows your feet. Get back onto the dry bank.':''},
 ]);
 return {urgent,caption:message?.text||'',kind:message?.kind||'',
  dialogue:!urgent&&preferences.subtitles?(r.dialogueTime>0?r.dialogue:announcementCaption(r)):''};
}
