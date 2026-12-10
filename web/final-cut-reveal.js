import {BOARD_READY,BOARD_STARTUP} from './final-cut-arrival.js';
import {attackWarning} from './final-cut-ambush.js?v=20261209-explosion-review';
import {lightsDown} from './final-cut-basins.js';

const smooth=value=>{const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t);};
// Hold complete darkness while the camera flies across the 18th to Joe (0..2.65s),
// then ignite cab light -> markers -> headlamps & sequential arc-strike stadium banks.
const firstReveal=r=>!r.openingSeen&&(r.rig.phase==='waiting'||r.rig.phase==='reveal')?(r.rig.phase==='reveal'?smooth((r.rig.age-4.05)/3.35):0):1;
function arcStrike(dt){
 if(dt<=0)return 0;
 // Sharp arc-lamp ignition flash, brief ballast dip, then full stadium lock.
 if(dt<.09)return smooth(dt/.09)*1.28;
 if(dt<.19)return 1.28-.46*smooth((dt-.09)/.1);
 return .82+.18*smooth((dt-.19)/.26);
}
export function openingBankLevels(r){
 if(r.openingSeen||r.rig.phase!=='reveal')return [1,1,1,1];
 // East apron tower strikes first behind Joe, then near-west, far-east, far-west.
 const triggers=[4.8,5.55,6.3,7.05];
 return [0,1,2,3].map(i=>{
  const order=[1,0,3,2].indexOf(i);
  return Math.min(1.28,arcStrike(r.rig.age-triggers[order]));
 });
}
export function courseLightState(r){
 const stageDim=!r.won&&(r.stage||0)>=2?.76:1;
 return r.shiftMode==='blackout'?.05:firstReveal(r)*stageDim*(1-.9*lightsDown(r));
}

// Before the ROUND button is pressed and throughout the aerial flyover (0..2.65s),
// Joe sits mounted in pitch darkness. At 2.65s his cab lamp carves his face out of
// the black, followed by wing markers (3.65s) and main headlamps (4.05s).
export function rigLampState(r){
 const fade=r.won?Math.max(0,1-r.ending.age/8):1;
 const j=r.rig;
 const darkWait=!r.openingSeen&&j.phase==='waiting'&&!r.arrival.requested;
 const legacyWarm=r.arrival.ready?1:smooth((r.arrival.age-(BOARD_READY-BOARD_STARTUP))/.65);
 const marker=darkWait?0:(!r.openingSeen&&j.phase==='reveal')?smooth((j.age-3.65)/.45):legacyWarm;
 const cab=darkWait?0:(!r.openingSeen&&j.phase==='reveal')?smooth((j.age-2.65)/.42):firstReveal(r);
 const reedStaging=!!j.reedStalk&&['turn','align','stalk','announce'].includes(j.phase);
 const lead=.45+.12*Math.min(3,Math.max(0,r.priorEvidence|0));
 const stalk=reedStaging?(j.phase==='announce'?smooth((j.age-attackWarning(r)+lead)/lead):0):1;
 const stage=r.won?0:r.stage||0;
 const dazzled=(j.rattled||0)>0?.22+.25*Math.abs(Math.sin(r.time*26)):1;
 return {
  marker:marker*fade*(reedStaging?.03+.97*stalk:1)*(stage>=2?.35:stage===1?.7:1),
  beam:firstReveal(r)*fade*stalk*dazzled*(stage>=2?.92:1),
  cab:cab*fade*stalk*dazzled,
 };
}
