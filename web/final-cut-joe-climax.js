import * as THREE from './vendor/three/three.module.js';
import {mergeGeometries} from './vendor/three/addons/utils/BufferGeometryUtils.js';
import {clamp} from './final-cut-course.js';
import {groundHeight} from './final-cut-arrival-layout.js';
import {EXIT_END,BLOAT_START,EXPLODE_AT} from './final-cut-ending.js';
import {attachLightLoopOptimization} from './final-cut-light-cull.js';

const smooth=t=>{const x=clamp(t,0,1);return x*x*(3-2*x);};
const band=(t,a,b)=>smooth((t-a)/Math.max(1e-4,b-a));
const pulse=(t,a,b)=>t<=a||t>=b?0:Math.sin((t-a)/(b-a)*Math.PI);

const _u=new THREE.Vector3(),_m=new THREE.Vector3(),_e=new THREE.Vector3(),_d=new THREE.Vector3();
const _dummy=new THREE.Object3D();

// Guarantee every theatrical or stagger IK hand/foot target lies strictly inside
// the 2-bone analytic reach shell so `handError` and `footError` stay < 0.001 m.
export function clampTwoBoneTarget(upper,lower,end,targetWorld,margin=.014){
 upper.getWorldPosition(_u);lower.getWorldPosition(_m);end.getWorldPosition(_e);
 const l1=_u.distanceTo(_m),l2=_m.distanceTo(_e);
 const maxR=Math.max(.08,l1+l2-margin),minR=Math.abs(l1-l2)+.024;
 _d.copy(targetWorld).sub(_u);
 const dist=_d.length();
 if(dist>maxR)targetWorld.copy(_u).addScaledVector(_d,maxR/dist);
 else if(dist<minR&&dist>1e-5)targetWorld.copy(_u).addScaledVector(_d,minR/dist);
 return targetWorld;
}

// Map spoken dialogue IDs to matching signature superintendent gestures, or cycle
// through all 10 moves automatically while Joe lectures on the 18th bank.
const LINE_TO_MOVE={
 'taunt-1':0, // "Let's circle back on your survival. Offline." -> circle finger + throat-slash cut
 'taunt-2':1, // "Per my last email, the rough is out of scope." -> two-hand out-of-scope cross chop
 'taunt-3':2, // "I am going to need you to stay inside the mowing lines." -> point & draw turf boundary
 'taunt-4':3, // "Bentgrass does not file complaints. Be more like bentgrass." -> condescending palms-down press
 'taunt-5':4, // "This project has one blocker. It is you." -> raise one finger + fierce accusing chest jab
 'taunt-6':5, // "Let's take this to the fairway and align on next steps." -> wide "bring it on" double beckon
 'taunt-7':6, // "Quick sync. You are trespassing on my deliverables." -> double chest/badge thump
 'taunt-8':7, // "Thatch, aerate, escalate. That is the roadmap." -> 1-2-3 escalating two-hand chops
 'taunt-9':8, // "I have a hard stop at dawn. So do you." -> tap left-wrist brass watch
 'taunt-10':9,// "Your throwing arm is not on the project plan." -> crack neck & brush off shoulder
};

const MOVE_NAMES=[
 'taunt-circle-offline',
 'taunt-scope-chop',
 'taunt-mowing-lines',
 'taunt-bentgrass-press',
 'taunt-accuse-jab',
 'taunt-beckon-wave',
 'taunt-chest-thump',
 'taunt-roadmap-chops',
 'taunt-tap-watch',
 'taunt-neck-crack',
];

function evalSingleTauntMove(moveIdx,u,talkBeat){
 // Actor local coordinates: +x right, +y up, -z forward toward player (chest front ~ z = +0.06, hip center ~ z = +0.30).
 // Every gesture is staged to break cleanly OUTSIDE Joe's torso silhouette (|x| >= 0.36..0.62 m or overhead y >= 1.65 m)
 // with clear anticipation -> readable apex hold -> follow-through phrasing from 6-14 m chipping distance.
 const env=Math.sin(clamp(u,0,1)*Math.PI);
 const hold=(a,b,fade=.12)=>band(u,a,a+fade)*(1-band(u,b-fade,b));
 const p={
  hipX:0,hipY:0,hipZ:0,
  spineX:.04,spineY:0,spineZ:0,
  chestX:.06,chestY:0,chestZ:0,
  headX:-.03,headY:0,headZ:0,
  handL:[-.32,.88,.24],poleL:[-.68,-.76,.34],wristL:[0,0,0],
  handR:[.32,.88,.24],poleR:[.68,-.76,.34],wristR:[0,0,0],
 };
 switch(moveIdx%10){
  case 0:{
   // High overhead "circle-back" lasso wheel against the sky -> wide throat-slash "Offline!" cut
   const swirl=hold(.03,.50,.10);
   const cut=hold(.48,.96,.10);
   const slash=band(u,.55,.78);
   const a=u*Math.PI*6;
   p.hipX=-.055*swirl+.05*slash*cut;p.hipY=-.035*env;p.hipZ=-.04*cut;
   p.spineX=.06*env;p.chestX=.08*cut-.05*swirl;p.chestY=-.18*swirl+(.28-.56*slash)*cut;
   p.headX=.07*cut-.06*swirl;p.headY=-p.chestY*.52;p.headZ=.12*cut;
   // Left hand planted on hip with flared elbow triangle silhouette
   p.handL=[-.35*env-.30*(1-env),.99*env+.88*(1-env),.25];
   p.poleL=[-.88,-.18,-.18];p.wristL=[.22,0,-.28*env];
   if(cut>.02){
    p.handR=[-.24+.82*slash,1.43-.04*slash,-.02-.08*Math.sin(slash*Math.PI)];
    p.poleR=[.92,-.08,.24];
    p.wristR=[.15,.55*cut,-.38];
   }else{
    p.handR=[.44+Math.cos(a)*.11*swirl,1.66*swirl+.90*(1-swirl)+Math.sin(a)*.09*swirl,.04*swirl+.22*(1-swirl)];
    p.poleR=[.88,-.20,.26];
    p.wristR=[-.28*swirl,Math.cos(a)*.35*swirl,.18*swirl];
   }
   break;
  }
  case 1:{
   // Two-handed "OUT OF SCOPE!" high face-cross windup -> explosive umpire wide horizontal slash!
   const wind=hold(.05,.34,.09),chop=hold(.30,.95,.10);
   const accent=Math.sin(clamp((u-.36)*2.4,0,1)*Math.PI)*.05*chop;
   p.hipY=-.07*(wind*.6+chop);p.hipZ=-.06*chop+.03*wind;
   p.spineX=.10*chop-.05*wind;p.chestX=.14*chop-.08*wind;
   p.headX=-.08*chop+talkBeat*.04;
   const rest=Math.max(0,1-wind-chop);
   p.handL=[.12*wind-(.60+accent)*chop-.31*rest,1.44*wind+1.24*chop+.88*rest,-.05*wind-.12*chop+.24*rest];
   p.handR=[-.12*wind+(.60+accent)*chop+.31*rest,1.48*wind+1.24*chop+.88*rest,-.07*wind-.12*chop+.24*rest];
   p.poleL=[-.95,-.18,.28];p.poleR=[.95,-.18,.28];
   p.wristL=[.18*chop,-.42*chop,.25*wind];p.wristR=[.18*chop,.42*chop,-.25*wind];
   break;
  }
  case 2:{
   // Deep side-lunge + wide 1.1 m groundskeeper mowing-line boundary sweep across the turf
   const act=hold(.04,.96,.11),sweep=band(u,.18,.80);
   const pan=-.46+1.04*sweep;
   p.hipX=pan*.18*act;p.hipY=-.10*act;p.hipZ=-.06*act;
   p.spineX=.15*act;p.spineY=-pan*.28*act;
   p.chestX=.19*act;p.chestY=-pan*.46*act;
   p.headX=.18*act;p.headY=pan*.26*act;
   // Left hand braced on bent left knee/thigh
   p.handL=[-.34*act-.31*(1-act),.81*act+.88*(1-act),.14*act+.24*(1-act)];
   p.poleL=[-.82,-.28,.34];p.wristL=[.32*act,0,-.15*act];
   p.handR=[(.10+pan*.52)*act+.31*(1-act),1.06*act+.88*(1-act),-.24*act+.24*(1-act)];
   p.poleR=[.92,-.24,.22];p.wristR=[.28*act,-pan*.35*act,-.12*act];
   break;
  }
  case 3:{
   // Wide T-spread palms-down "be more like bentgrass" condescending double press outside silhouette
   const act=hold(.04,.96,.11);
   const press=Math.sin(u*Math.PI*2.5)**2*act;
   p.hipY=-.065*act-.035*press;p.hipZ=-.06*act;
   p.spineX=.11*act+.03*press;p.chestX=.15*act+.05*press;
   p.headX=-.09*act+.06*press;p.headZ=-.11*act;
   p.handL=[-.52*act-.31*(1-act),(1.34-.34*press)*act+.88*(1-act),-.10*act+.24*(1-act)];
   p.handR=[.52*act+.31*(1-act),(1.34-.34*press)*act+.88*(1-act),-.10*act+.24*(1-act)];
   p.poleL=[-.92,-.22,.28];p.poleR=[.92,-.22,.28];
   p.wristL=[.52*act,0,.14*act];p.wristR=[.52*act,0,-.14*act];
   break;
  }
  case 4:{
   // High overhead "ONE blocker!" finger -> angled fencer-profile accusing point ("It is YOU!")
   const raise=hold(.04,.38,.09),point=hold(.34,.96,.10);
   const jab=Math.max(0,Math.sin((u-.38)*Math.PI*6))*point;
   const act=Math.min(1,raise+point),rest=1-act;
   p.hipX=.05*point;p.hipY=-.055*point;p.hipZ=-.07*point-.03*jab;
   p.spineX=.08*point+.04*jab;p.spineY=.24*point;
   p.chestX=.10*point+.06*jab;p.chestY=.42*point;
   p.headX=-.06*point+.05*jab;p.headY=-.34*point;
   // Left hand on hip for open elbow negative space
   p.handL=[-.36*act-.31*rest,.99*act+.88*rest,.25];
   p.poleL=[-.90,-.15,-.20];p.wristL=[.20*act,0,-.28*act];
   p.handR=[
    .40*raise+(.42+.04*jab)*point+.31*rest,
    1.72*raise+(1.36+.02*jab)*point+.88*rest,
    .06*raise+(-.28-.08*jab)*point+.24*rest
   ];
   p.poleR=[.88,-.24,.20];
   p.wristR=[-.18*raise-.12*point,-.22*point,0];
   break;
  }
  case 5:{
   // Deep wide brawler crouch + wide-open "COME AT ME / CHIP IT HERE!" double palms-up beckon
   const stance=hold(.03,.97,.10);
   const curl=Math.sin(u*Math.PI*6)*stance;
   p.hipY=-.115*stance;p.hipZ=-.05*stance;
   p.spineX=.11*stance;p.chestX=.14*stance-.04*curl;
   p.headX=-.11*stance+.05*curl;
   const wave=Math.max(0,curl);
   p.handL=[(-.54+.10*wave)*stance-.31*(1-stance),(1.24+.08*wave)*stance+.88*(1-stance),(-.14+.12*wave)*stance+.24*(1-stance)];
   p.handR=[(.54-.10*wave)*stance+.31*(1-stance),(1.24+.08*wave)*stance+.88*(1-stance),(-.14+.12*wave)*stance+.24*(1-stance)];
   p.poleL=[-.95,-.36,.18];p.poleR=[.95,-.36,.18];
   p.wristL=[-.55*stance-.32*wave,-.35*stance,0];
   p.wristR=[-.55*stance-.32*wave,.35*stance,0];
   break;
  }
  case 6:{
   // Wide chest-flare windup -> double badge chest-thump -> defiant overhead fist salute!
   const act=hold(.03,.97,.09);
   const wind=hold(.04,.24,.06);
   const thump=(pulse(u,.22,.44)+pulse(u,.46,.68))*act;
   const salute=hold(.66,.96,.09);
   p.hipY=-.045*act;p.hipZ=.04*thump-.03*salute;
   p.spineX=-.07*(wind+salute)+.05*thump;
   p.chestX=-.12*(wind+salute)+.08*thump;p.chestY=-.14*salute;
   p.headX=.07*thump-.09*salute;p.headY=.10*salute;
   p.handL=[-.50*(wind+salute*.6)-.35*act*(1-wind-salute*.6)-.31*(1-act),(1.16*wind+.98*(1-wind))*act+.88*(1-act),.18*act+.24*(1-act)];
   p.poleL=[-.92,-.22,-.12];p.wristL=[.15*act,0,-.24*act];
   const rx=salute>.02?.44:(.52*wind+(.02+.12*(1-thump))*(1-wind));
   const ry=salute>.02?1.70:(1.30*wind+(1.26+.03*thump)*(1-wind));
   const rz=salute>.02?.05:(.12*wind+(.02+.11*(1-thump))*(1-wind));
   p.handR=[rx*act+.31*(1-act),ry*act+.88*(1-act),rz*act+.24*(1-act)];
   p.poleR=[.96,-.10,.18];p.wristR=[-.24*salute+.18*thump,0,-.20*thump];
   break;
  }
  case 7:{
   // "Thatch! Aerate! Escalate!" — 3 distinct wide stepped silhouette poses: low left chop -> mid right chop -> twin overhead V-raise!
   const b1=hold(.05,.35,.07),b2=hold(.35,.65,.07),b3=hold(.65,.97,.08);
   const act=Math.min(1,b1+b2+b3);
   p.hipX=-.06*b1+.06*b2;p.hipY=-.07*(b1+b2)-.04*b3;p.hipZ=-.05*b3;
   p.spineX=.10*(b1+b2)-.08*b3;p.spineY=.18*b1-.18*b2;
   p.chestX=.13*(b1+b2)-.12*b3;p.chestY=.28*b1-.28*b2;
   p.headX=.06*(b1+b2)-.10*b3;p.headY=-.16*b1+.16*b2;
   p.handL=[(-.54*b1-.34*b2-.48*b3)*act-.31*(1-act),(.98*b1+.96*b2+1.70*b3)*act+.88*(1-act),(-.16*b1+.22*b2+.02*b3)*act+.24*(1-act)];
   p.handR=[(.34*b1+.56*b2+.48*b3)*act+.31*(1-act),(.96*b1+1.28*b2+1.70*b3)*act+.88*(1-act),(.22*b1-.18*b2+.02*b3)*act+.24*(1-act)];
   p.poleL=[-.92,-.24,.24];p.poleR=[.92,-.24,.24];
   p.wristL=[.25*b1-.22*b3,-.35*b1,0];p.wristR=[.25*b2-.22*b3,.35*b2,0];
   break;
  }
  case 8:{
   // "Hard stop at dawn!" — left watch held out in wide profile negative space while right hand arcs high & taps dial!
   const holdW=hold(.06,.94,.10);
   const tap=Math.max(0,Math.sin((u-.22)*Math.PI*7))*holdW;
   p.hipX=.06*holdW;p.hipY=-.035*holdW;
   p.spineY=-.18*holdW;p.chestX=.08*holdW;p.chestY=-.28*holdW;
   p.headX=.14*holdW+.04*tap;p.headY=.24*holdW;p.headZ=-.11*holdW;
   p.handL=[-.31*(1-holdW)-.36*holdW,.88*(1-holdW)+1.30*holdW,.24*(1-holdW)-.04*holdW];
   p.poleL=[-.95,-.16,.16];p.wristL=[.15*holdW,.55*holdW,0];
   p.handR=[.31*(1-holdW)+(-.26-.05*tap)*holdW,.88*(1-holdW)+(1.48-.12*tap)*holdW,.24*(1-holdW)+(-.09+.04*tap)*holdW];
   p.poleR=[.86,-.14,.28];p.wristR=[.36*tap,-.28*holdW,0];
   break;
  }
  default:{
   // Arrogant twin-triangle hands-on-hips power stance + heavy neck-crack left/right + wide shoulder dust-flick!
   const c1=hold(.06,.42,.08),c2=hold(.42,.74,.08),flick=hold(.72,.96,.07),act=hold(.03,.97,.09);
   p.hipX=(.065*c1-.065*c2+.04*flick);p.hipY=-.04*act;
   p.spineZ=-p.hipX*.75;p.chestZ=.08*(c1-c2);p.chestY=.15*c1-.15*c2-.22*flick;
   p.headZ=.32*c1-.34*c2;p.headX=.05*act;p.headY=-.14*c1+.14*c2+.18*flick;
   p.handL=[-.36*act-.31*(1-act),1.00*act+.88*(1-act),.25];
   p.poleL=[-.92,-.14,-.22];p.wristL=[.22*act,0,-.30*act];
   if(flick>.02){
    const sweep=band(u,.74,.92);
    p.handR=[-.12+.70*sweep,1.42+.06*sweep,.02-.08*sweep];
    p.poleR=[.90,-.18,.24];p.wristR=[-.24,.35*sweep,.28];
   }else{
    p.handR=[.36*act+.31*(1-act),1.00*act+.88*(1-act),.25];
    p.poleR=[.92,-.14,-.22];p.wristR=[.22*act,0,.30*act];
   }
   break;
  }
 }
 return p;
}

export function computeTauntPerformance(r,e,reduced){
 if(reduced){
  return {
   action:'taunt-planted',
   hipOffset:{x:0,y:-.015,z:0},
   spineRot:[.03,0,0],chestRot:[.05,0,0],headRot:[-.02,0,0],
   handL:[-.29,.87,.24],poleL:[-.62,-.82,.35],
   handR:[.29,.87,.24],poleR:[.62,-.82,.35],
  };
 }
 const hits=e.hits||0,wound=hits===1?.45:hits>=2?1:0;
 const t=r.time,activeLine=r.drama?.active;
 const speaking=!!activeLine&&activeLine.id?.startsWith('taunt-');
 const talkBeat=speaking?Math.sin((t-activeLine.started)*11.5)*.6+Math.sin((t-activeLine.started)*17.3)*.4:0;
 const cycleDur=2.75;
 let moveIdx,u;
 if(speaking&&LINE_TO_MOVE[activeLine.id]!==undefined){
  moveIdx=LINE_TO_MOVE[activeLine.id];
  u=clamp((t-activeLine.started)/Math.max(1.8,activeLine.duration),0,1);
 }else{
  const clock=Math.max(0,e.age-EXIT_END);
  moveIdx=Math.floor(clock/cycleDur)%10;
  u=(clock%cycleDur)/cycleDur;
 }
 const m=evalSingleTauntMove(moveIdx,u,talkBeat);
 // Layer continuous breathing, predatory weight sway, syllable emphasis & escalating wound tremor
 const breathRate=1.85+wound*1.85;
 const breath=Math.sin(t*breathRate)*.018*(1+wound*.95);
 const sway=Math.sin(t*1.15)*.032*(1+wound*.35);
 const rageTremor=hits>=2?Math.sin(t*29)*.014+Math.cos(t*37)*.009:0;
 return {
  action:MOVE_NAMES[moveIdx%10],
  hipOffset:{
   x:m.hipX+sway,
   y:m.hipY-.028*wound-Math.abs(sway)*.18,
   z:m.hipZ+.015*wound,
  },
  spineRot:[
   m.spineX+.06*wound+breath*.45,
   m.spineY+rageTremor*.5,
   m.spineZ-sway*.45,
  ],
  chestRot:[
   m.chestX+.08*wound+breath+talkBeat*.028,
   m.chestY+talkBeat*.022+rageTremor,
   m.chestZ+sway*.35+rageTremor*.6,
  ],
  headRot:[
   m.headX-.05*wound-breath*.45+talkBeat*.045,
   m.headY-talkBeat*.03+rageTremor*1.2,
   m.headZ+(hits>=2?.07*Math.sin(t*2.9):0),
  ],
  handL:hits>=2&&!speaking?[-.12,1.06+breath*.4,.05]:m.handL,
  poleL:hits>=2&&!speaking?[-.88,-.22,.20]:m.poleL,
  wristL:hits>=2&&!speaking?[.28,.35,0]:m.wristL,
  handR:m.handR,
  poleR:m.poleR,
  wristR:m.wristR,
 };
}

// Visceral 1.65-second multi-stage stagger, spin, buckle & wide silhouette flail when struck by a golf ball!
export function computeHitReaction(r,e,reduced){
 const since=r.time-(e.hitAt??-99);
 const dur=(e.hits||1)>=2?1.72:1.45;
 if(reduced){
  if(since<0||since>.5)return null;
  const k=Math.sin(since/.5*Math.PI);
  return {
   weight:1,action:'struck-flinch',
   hipOffset:{x:0,y:-.04*k,z:.06*k},
   spineRot:[-.08*k,0,0],chestRot:[-.14*k,0,0],headRot:[-.12*k,0,0],
   handL:[-.32,.98,.20],poleL:[-.9,-.35,.3],wristL:[0,0,0],
   handR:[.32,.98,.20],poleR:[.9,-.35,.3],wristR:[0,0,0],
  };
 }
 if(since<0||since>=dur)return null;
 const side=e.hitSide||1,zone=e.hitZone||'chest',heavy=(e.hits||1)>=2?1.32:1;
 const whip=pulse(since,0,.28);
 const buckle=band(since,.14,.38)*(1-band(since,.98,dur-.12));
 const snarl=pulse(since,.92,dur);
 const blendOut=1-band(since,dur-.28,dur);
 const headShake=buckle*Math.sin(since*26)*.18;
 const cough=buckle*Math.max(0,Math.sin(since*14))*.06*heavy;

 const isHead=zone==='head',isGut=zone==='gut';
 const spinYaw=side*(.48*whip+.30*buckle-.16*snarl)*heavy;
 const chestWhip=isGut?(.34*whip+.46*buckle):(-.40*whip+.38*buckle-.12*snarl);
 const headWhip=isHead?(-.54*whip+.26*buckle):isGut?(.28*whip+.30*buckle):(-.36*whip+.24*buckle);

 // Clutch the exact struck zone while the opposite arm flails high and wide OUTSIDE the torso silhouette!
 const clutchTarget=isHead?[side*.14,1.56,-.02]:isGut?[side*.08,1.02,.03]:[side*.10,1.25,.02];
 const flailTarget=[-side*(.56*whip+.42*buckle+.46*snarl),1.52*whip+.94*buckle+1.44*snarl,.12*whip-.12*buckle-.24*snarl];
 const clutchWeight=clamp(whip*.48+buckle,0,1);
 const restL=[-.30,.92,.22],restR=[.30,.92,.22];
 const lerp3=(a,b,w)=>[a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w,a[2]+(b[2]-a[2])*w];
 const handHit=lerp3(side<0?restL:restR,clutchTarget,clutchWeight);
 const handOff=lerp3(side<0?restR:restL,flailTarget,clamp(whip+buckle*.88+snarl*.92,0,1));
 const hitWrist=[.32*clutchWeight,side*.40*clutchWeight,0];
 const offWrist=[-.38*whip+.22*snarl,-side*.30*whip,-side*.25*whip];

 return {
  weight:blendOut,
  action:`struck-${e.hits||1}-${zone}`,
  hipOffset:{
   x:-side*(.09*whip+.11*buckle)*heavy,
   y:-(.08*whip+.21*buckle*heavy)-cough*.4,
   z:(.12*whip+.09*buckle)*heavy,
  },
  spineRot:[
   (-.15*whip+.24*buckle)*heavy+cough,
   spinYaw*.48,
   -side*(.12*whip+.14*buckle)*heavy,
  ],
  chestRot:[
   chestWhip*heavy+cough,
   spinYaw*.78,
   -side*(.16*whip+.17*buckle)*heavy,
  ],
  headRot:[
   headWhip*heavy-cough*.6,
   side*.36*whip+headShake,
   -side*.24*whip+headShake*.4,
  ],
  handL:side<0?handHit:handOff,
  poleL:[-.95,-.24,.24],
  wristL:side<0?hitWrist:offWrist,
  handR:side>0?handHit:handOff,
  poleR:[.95,-.24,.24],
  wristR:side>0?hitWrist:offWrist,
 };
}

// Post-wreck furious stalk from the bogged tractor to the road gate (`j.phase === 'walk'`).
export function computePostWreckWalkAddons(r,e,j,gait,reduced){
 if(reduced||gait<=0)return null;
 const walkAge=Math.max(0,e.age-EXIT_END);
 const shakeEnv=walkAge<2.6?(1-band(walkAge,1.9,2.6)):0;
 const shakeMud=shakeEnv>0?Math.sin(walkAge*16)*Math.exp(-walkAge*.75)*shakeEnv:0;
 const wipeEnv=pulse(walkAge,2.5,4.8);
 const limp=walkAge<3.6?Math.max(0,Math.sin(j.walk*4.3))*(1-band(walkAge,2.2,3.6)):0;
 const glare=clamp(wrapAngle(Math.atan2(r.player.x-j.x,r.player.y-j.y)-j.yaw),-.68,.68);
 return {
  hipOffset:{x:limp*.022*gait,y:-limp*.026*gait,z:0},
  spineAddX:(.032+limp*.025)*gait,
  chestAddX:(.068+.03*wipeEnv)*gait,
  chestAddY:(-glare*.20+.12*wipeEnv)*gait,
  chestAddZ:(shakeMud*.06-limp*.04)*gait,
  headAddX:(-.035+.08*wipeEnv)*gait,
  headAddY:(-glare*.44*(1-.5*wipeEnv)+shakeMud*.14)*gait,
  headAddZ:(shakeMud*.12-.06*wipeEnv)*gait,
  rightShakeX:shakeMud*.16*gait,
  rightShakeY:Math.abs(shakeMud)*.09*gait,
  rightShakeZ:-Math.abs(shakeMud)*.05*gait,
  rightWrist:shakeEnv>.02?[shakeMud*.48,0,shakeMud*.26]:null,
  leftAddX:.18*wipeEnv*gait,
  leftAddY:.52*wipeEnv*gait,
  leftAddZ:-.22*wipeEnv*gait,
 };
}
function wrapAngle(a){return Math.atan2(Math.sin(a),Math.cos(a));}

// Build the high-performance 3D floodlit botanical vortex explosion:
// - Strictly zero gore: 560 dew-tipped multi-species 3D grass blades, 64 clover & root-crown sod tufts,
//   96 spinning 3D meadow wildflower & daisy blooms, 144 floating 4-vaned dandelion seed parachutes,
//   48 unfurling S-curved ribbon-grass & yarn streamers, 64 divot granules/buttons, 52 radial clipping drifts,
//   24 tattered sweater/canvas scraps, and 11 hero groundskeeper props (with active LED on the landed radio!).
// - Analytic helical wind-vortex math, light-loop culled & startup pre-warmed for <17 ms frame-1 detonation.
export function createJoeExplosionDebris(scene){
 const group=new THREE.Group();group.name='FinalCutJoeExplosion';group.visible=false;
 scene.add(group);

 const paintVertexColor=(geo,hexColor)=>{
  const g=geo.index?geo.clone():geo.toNonIndexed();
  g.deleteAttribute('uv');
  if(!g.index){
   const n=g.attributes.position.count,idx=new Uint16Array(n);
   for(let i=0;i<n;i++)idx[i]=i;
   g.setIndex(new THREE.BufferAttribute(idx,1));
  }
  const c=new THREE.Color(hexColor),cnt=g.attributes.position.count,arr=new Float32Array(cnt*3);
  for(let i=0;i<cnt;i++){arr[i*3]=c.r;arr[i*3+1]=c.g;arr[i*3+2]=c.b;}
  g.setAttribute('color',new THREE.BufferAttribute(arr,3));
  g.computeVertexNormals();
  geo.dispose();
  return g;
 };

 const mats={
  mound:attachLightLoopOptimization(new THREE.MeshLambertMaterial({vertexColors:true}),'joe-exp-mound-v2-lc'),
  blade:attachLightLoopOptimization(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'joe-exp-blade-v2-lc'),
  tuft:attachLightLoopOptimization(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'joe-exp-tuft-v2-lc'),
  flower:attachLightLoopOptimization(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'joe-exp-flower-v2-lc'),
  fluff:attachLightLoopOptimization(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'joe-exp-fluff-v2-lc'),
  ribbon:attachLightLoopOptimization(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'joe-exp-ribbon-v2-lc'),
  granule:attachLightLoopOptimization(new THREE.MeshLambertMaterial({color:'#ffffff'}),'joe-exp-granule-v2-lc'),
  shred:attachLightLoopOptimization(new THREE.MeshLambertMaterial({color:'#ffffff',side:THREE.DoubleSide}),'joe-exp-shred-v2-lc'),
  gear:attachLightLoopOptimization(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'joe-exp-gear-v2-lc'),
  radioLed:new THREE.MeshBasicMaterial({color:'#ff6a28'}),
 };

 // 1. Fresh-Mown Multi-Ring Grass-Clipping Mounds & Drifts (52 variegated lush clippings heaps hugging the green — 1 draw call)
 const moundGeo=new THREE.CylinderGeometry(.72,1,.060,12,2,false);
 {const p=moundGeo.attributes.position,cols=new Float32Array(p.count*3);
  const cBase=new THREE.Color('#234f16'),cMid=new THREE.Color('#4d942f'),cTip=new THREE.Color('#97cf4e'),cThatch=new THREE.Color('#9e8f4b'),cClover=new THREE.Color('#e9f5d3'),tmp=new THREE.Color();
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z);
   const lobe=1+.28*Math.sin(a*3+.7)+.19*Math.cos(a*5-.4)+.12*Math.sin(a*7+1.1);
   const hNorm=clamp((y+.030)/.060,0,1);
   const ridge=.013*Math.max(0,Math.sin(a*9+r*6))*hNorm;
   const dome=hNorm*(1-r*r*.50)*(.060+.026*Math.cos(a*4))+ridge;
   p.setXYZ(i,x*lobe,dome,z*lobe);
   const thatchMix=.24*Math.max(0,Math.sin(a*6+r*5));
   const cloverFleck=hNorm>.80&&Math.sin(a*11+r*9)>.82?.44:0;
   tmp.copy(cBase).lerp(cMid,clamp(hNorm*1.2,0,1)).lerp(cTip,hNorm*(1-r*.52)*.64).lerp(cThatch,thatchMix).lerp(cClover,cloverFleck);
   cols[i*3]=tmp.r;cols[i*3+1]=tmp.g;cols[i*3+2]=tmp.b;
  }
  moundGeo.setAttribute('color',new THREE.BufferAttribute(cols,3));
  moundGeo.computeVertexNormals();
 }
 const MOUND_COUNT=52;
 const moundMesh=new THREE.InstancedMesh(moundGeo,mats.mound,MOUND_COUNT);
 moundMesh.frustumCulled=false;moundMesh.castShadow=false;moundMesh.receiveShadow=true;group.add(moundMesh);
 const moundPalette=['#5ca137','#468229','#72b041','#88ba4a','#3b7023','#998e4c','#65a83c'];
 const tmpCol=new THREE.Color();
 const moundSpecs=Array.from({length:MOUND_COUNT},(_,i)=>{
  const ring=i===0?0:i<11?.33+(i%10)*.14:i<30?1.02+((i*5)%19)*.092:2.02+((i*7)%22)*.102;
  const ang=i*2.39996;
  const rad=i===0?.96:i<11?.38+(i%3)*.11:i<30?.18+(i%5)*.06:.11+(i%4)*.05;
  const hScale=i===0?2.35:i<11?1.36+(i%3)*.26:.64+(i%4)*.22;
  moundMesh.setColorAt(i,tmpCol.set(moundPalette[i%moundPalette.length]).offsetHSL(0,0,.04*((i%3)-1)));
  return {dx:Math.cos(ang)*ring,dy:Math.sin(ang)*ring,rad,hScale,rot:ang*1.7,delay:ring*.034};
 });
 if(moundMesh.instanceColor)moundMesh.instanceColor.needsUpdate=true;

 // 2. 560 Dew-Tipped Multi-Species 3D Curved V-Creased Grass Blades (1 draw call!)
 const bladeGeo=new THREE.BufferGeometry();
 {
  const pts=[
   -.023,0,0,       .023,0,0,
   -.020,.080,.011,  0,.084,-.006,  .020,.080,.011,
   -.012,.168,.038,  .012,.168,.038,
    0,.258,.084,
  ];
  // Dew-kissed floodlit sheen gradient from rich emerald base to luminous pale chartreuse-silver tip
  const cols=[
   .56,.68,.44,  .56,.68,.44,
   .78,.92,.66,  .68,.84,.58,  .78,.92,.66,
   .95,1.0,.84,  .95,1.0,.84,
   1.0,1.0,.96,
  ];
  const idx=[0,1,3, 0,3,2, 1,4,3, 2,3,5, 3,6,5, 3,4,6, 5,6,7];
  bladeGeo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  bladeGeo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  bladeGeo.setIndex(idx);
  bladeGeo.computeVertexNormals();
 }
 const BLADE_COUNT=560;
 const bladeMesh=new THREE.InstancedMesh(bladeGeo,mats.blade,BLADE_COUNT);
 bladeMesh.frustumCulled=false;bladeMesh.castShadow=false;group.add(bladeMesh);
 const bladeTones=['#5ab036','#78c445','#387822','#96d453','#bda957','#4e9930','#b2e063','#498a52','#cfa958','#84cc4b'];
 for(let i=0;i<BLADE_COUNT;i++)bladeMesh.setColorAt(i,tmpCol.set(bladeTones[i%bladeTones.length]));
 if(bladeMesh.instanceColor)bladeMesh.instanceColor.needsUpdate=true;

 // 3. 64 Multi-Blade 3D Clover & Root-Crown Sod Tufts (1 draw call!)
 const tuftGeo=(()=>{
  const parts=[];
  const soil=paintVertexColor(new THREE.CylinderGeometry(.034,.048,.026,6),'#4d3f26');
  soil.translate(0,.013,0);parts.push(soil);
  const thatch=paintVertexColor(new THREE.CylinderGeometry(.044,.036,.016,6),'#918046');
  thatch.translate(0,.028,0);parts.push(thatch);
  for(let k=0;k<6;k++){
   const b=bladeGeo.clone();
   const s=.80+(k%3)*.17;
   b.scale(s*1.18,s,s);
   b.rotateX(.22+(k%3)*.13);
   b.rotateY(k*Math.PI/3+.25);
   b.translate(0,.024,0);
   parts.push(b);
  }
  const stem=paintVertexColor(new THREE.CylinderGeometry(.0035,.0045,.098,4),'#6ca13f');
  stem.rotateZ(.18);stem.translate(.012,.068,.008);parts.push(stem);
  const floret=paintVertexColor(new THREE.OctahedronGeometry(.022,0),'#f5f8e8');
  floret.scale(1.18,.68,1.18);floret.translate(.021,.120,.010);parts.push(floret);
  const merged=mergeGeometries(parts,false);
  parts.forEach(p=>p.dispose());
  merged.computeVertexNormals();
  return merged;
 })();
 const TUFT_COUNT=64;
 const tuftMesh=new THREE.InstancedMesh(tuftGeo,mats.tuft,TUFT_COUNT);
 tuftMesh.frustumCulled=false;tuftMesh.castShadow=false;group.add(tuftMesh);
 for(let i=0;i<TUFT_COUNT;i++)tuftMesh.setColorAt(i,tmpCol.set(bladeTones[(i*3)%bladeTones.length]));
 if(tuftMesh.instanceColor)tuftMesh.instanceColor.needsUpdate=true;

 // 4. 96 Spinning 3D Meadow Wildflowers, Lawn Daisies & Clover Blossoms (6-petal bloom + golden pollen disc + green calyx — 1 draw call!)
 const flowerGeo=(()=>{
  const parts=[];
  const stem=paintVertexColor(new THREE.CylinderGeometry(.003,.004,.055,4),'#599636');
  stem.translate(0,.027,0);parts.push(stem);
  const disc=paintVertexColor(new THREE.CylinderGeometry(.016,.012,.012,6),'#f5c63c');
  disc.translate(0,.056,0);parts.push(disc);
  for(let k=0;k<6;k++){
   const petal=paintVertexColor(new THREE.PlaneGeometry(.024,.044,1,1),'#ffffff');
   petal.translate(0,.022,0);
   petal.rotateX(Math.PI*.42);
   petal.rotateY(k*Math.PI/3);
   petal.translate(0,.054,0);
   parts.push(petal);
  }
  const merged=mergeGeometries(parts,false);
  parts.forEach(p=>p.dispose());
  merged.computeVertexNormals();
  return merged;
 })();
 const FLOWER_COUNT=96;
 const flowerMesh=new THREE.InstancedMesh(flowerGeo,mats.flower,FLOWER_COUNT);
 flowerMesh.frustumCulled=false;flowerMesh.castShadow=false;group.add(flowerMesh);
 const flowerTones=['#ffffff','#f7faee','#f5d7e4','#ffe666','#e2f0fc','#fff8dc','#f2cce0'];
 for(let i=0;i<FLOWER_COUNT;i++)flowerMesh.setColorAt(i,tmpCol.set(flowerTones[i%flowerTones.length]));
 if(flowerMesh.instanceColor)flowerMesh.instanceColor.needsUpdate=true;

 // 5. 144 Shimmering 4-Vaned Dandelion & Cotton-Grass Pappus Parachutes (1 draw call!)
 const fluffGeo=(()=>{
  const parts=[];
  const seed=paintVertexColor(new THREE.ConeGeometry(.0075,.024,4),'#947f40');
  seed.rotateX(Math.PI);seed.translate(0,.012,0);parts.push(seed);
  const stalk=paintVertexColor(new THREE.CylinderGeometry(.0018,.0022,.058,4),'#dce6cc');
  stalk.translate(0,.050,0);parts.push(stalk);
  for(let k=0;k<4;k++){
   const pappus=paintVertexColor(new THREE.PlaneGeometry(.078,.050,1,1),k%2===0?'#fbfff5':'#ebf5de');
   pappus.rotateX(.28+(k%2)*.10);
   pappus.rotateY(k*Math.PI/4);
   pappus.translate(0,.082,0);
   parts.push(pappus);
  }
  const merged=mergeGeometries(parts,false);
  parts.forEach(p=>p.dispose());
  merged.computeVertexNormals();
  return merged;
 })();
 const FLUFF_COUNT=144;
 const fluffMesh=new THREE.InstancedMesh(fluffGeo,mats.fluff,FLUFF_COUNT);
 fluffMesh.frustumCulled=false;fluffMesh.castShadow=false;group.add(fluffMesh);
 const fluffTones=['#fafff2','#edf7df','#fffff5','#e4f2d0','#f5faea'];
 for(let i=0;i<FLUFF_COUNT;i++)fluffMesh.setColorAt(i,tmpCol.set(fluffTones[i%fluffTones.length]));
 if(fluffMesh.instanceColor)fluffMesh.instanceColor.needsUpdate=true;

 // 6. 48 Unfurling 3D Helical Ribbon-Grass & Unraveled Sweater-Yarn Streamers (1 draw call!)
 const ribbonGeo=new THREE.PlaneGeometry(.026,.36,1,6);
 {const p=ribbonGeo.attributes.position,cols=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),u=(y+.18)/.36;
   const curlZ=Math.sin(u*Math.PI*2.4)*.042,curlX=Math.cos(u*Math.PI*2.0)*.018;
   p.setXYZ(i,x*(1-.45*u)+curlX,y,curlZ);
   const shade=.76+.24*Math.sin(u*Math.PI);
   cols[i*3]=shade;cols[i*3+1]=shade;cols[i*3+2]=shade*.94;
  }
  ribbonGeo.setAttribute('color',new THREE.BufferAttribute(cols,3));
  ribbonGeo.computeVertexNormals();
 }
 const RIBBON_COUNT=48;
 const ribbonMesh=new THREE.InstancedMesh(ribbonGeo,mats.ribbon,RIBBON_COUNT);
 ribbonMesh.frustumCulled=false;ribbonMesh.castShadow=false;group.add(ribbonMesh);
 const ribbonTones=['#97d459','#e2edc0','#6eb53e','#b8e06c','#24402e','#c9bd6b','#7bc447'];
 for(let i=0;i<RIBBON_COUNT;i++)ribbonMesh.setColorAt(i,tmpCol.set(ribbonTones[i%ribbonTones.length]));
 if(ribbonMesh.instanceColor)ribbonMesh.instanceColor.needsUpdate=true;

 // 7. 64 Sandy-Loam Divot Crumbs, Golden Seed Panicles & Popped Brass Sweater Buttons (1 draw call!)
 const granuleGeo=new THREE.OctahedronGeometry(.026,0);
 const GRANULE_COUNT=64;
 const granuleMesh=new THREE.InstancedMesh(granuleGeo,mats.granule,GRANULE_COUNT);
 granuleMesh.frustumCulled=false;granuleMesh.castShadow=false;group.add(granuleMesh);
 const granuleTones=['#4b3d24','#5f4e30','#3d311d','#c8be79','#d4b056','#695838','#9e924f'];
 for(let i=0;i<GRANULE_COUNT;i++)granuleMesh.setColorAt(i,tmpCol.set(granuleTones[i%granuleTones.length]));
 if(granuleMesh.instanceColor)granuleMesh.instanceColor.needsUpdate=true;

 // 8. 24 Tattered Cable-Knit Sweater, Check-Shirt & Grass-Catcher Canvas Scraps (1 draw call)
 const shredGeo=new THREE.PlaneGeometry(.20,.105,3,2);
 {const p=shredGeo.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*18)*.024+Math.cos(p.getY(i)*22)*.013);
  shredGeo.computeVertexNormals();
 }
 const SHRED_COUNT=24;
 const shredMesh=new THREE.InstancedMesh(shredGeo,mats.shred,SHRED_COUNT);
 shredMesh.frustumCulled=false;shredMesh.castShadow=false;group.add(shredMesh);
 const shredTones=['#1e3325','#26402e','#18291e','#7f95a3','#59693d','#304d38'];
 for(let i=0;i<SHRED_COUNT;i++)shredMesh.setColorAt(i,tmpCol.set(shredTones[i%shredTones.length]));
 if(shredMesh.instanceColor)shredMesh.instanceColor.needsUpdate=true;

 // 9. 11 Single-Draw Merged Hero Groundskeeper Gear Props (with live transmit LED on the landed Walkie-Talkie!)
 const HEX={dark:'#19231f',leather:'#281c13',tanLeather:'#6e5032',brass:'#be9d52',sweater:'#1f3426',card:'#d8d3c2',turf:'#4c872e'};
 const heroProps=[];
 const addHero=(parts,vx,vy,vz,spinX,spinY,spinZ,restH=.04,restPitch=0,restRoll=0)=>{
  const geos=parts.map(([geo,hexColor,x,y,z,rx=0,ry=0,rz=0])=>{
   const cg=paintVertexColor(geo,hexColor);
   if(rx)cg.rotateX(rx);if(ry)cg.rotateY(ry);if(rz)cg.rotateZ(rz);
   cg.translate(x,y,z);
   return cg;
  });
  const merged=mergeGeometries(geos,false);
  geos.forEach(g=>g.dispose());
  merged.computeVertexNormals();
  const m=new THREE.Mesh(merged,mats.gear);
  m.castShadow=true;m.frustumCulled=false;
  group.add(m);
  const entry={mesh:m,vx,vy,vz,spinX,spinY,spinZ,restH,restPitch,restRoll,spec:{vx,vy,vz,y0:.52,drag:.42,bounce:.34,restH,vortex:0}};
  heroProps.push(entry);
  return entry;
 };

 const bootParts=()=>[
  [new THREE.BoxGeometry(.105,.035,.25),HEX.dark,0,-.055,.01],
  [new THREE.BoxGeometry(.098,.11,.15),HEX.leather,0,.01,.05],
  [new THREE.BoxGeometry(.094,.068,.12),HEX.leather,0,-.012,-.06],
  [new THREE.BoxGeometry(.035,.07,.015),HEX.brass,0,.02,-.03],
 ];
 addHero(bootParts(),-1.95,5.35,1.15,9.5,6.2,-11.4,.072,0,.15);
 addHero(bootParts(),2.25,4.85,-1.45,-8.4,10.6,9.2,.052,.22,1.48);
 // Estate Two-Way Walkie-Talkie Radio (lands deterministically at RADIO_LAND_OFFSET = (-2.71, +1.79)!)
 const radioHero=addHero([
  [new THREE.BoxGeometry(.065,.115,.038),HEX.dark,0,0,0],
  [new THREE.BoxGeometry(.046,.042,.041),HEX.sweater,0,.018,0],
  [new THREE.CylinderGeometry(.003,.0045,.13,6),HEX.dark,.018,.11,0,0,0,.22],
  [new THREE.CylinderGeometry(.007,.007,.016,8),HEX.brass,-.014,.064,0],
 ],-2.65,4.15,-1.75,12.2,-9.4,14.1,.022,Math.PI/2,.3);
 const radioLedMesh=new THREE.Mesh(new THREE.SphereGeometry(.012,6,5),mats.radioLed);
 radioLedMesh.position.set(.002,.056,.022);
 radioLedMesh.visible=false;
 radioHero.mesh.add(radioLedMesh);
 // Laminated Corporate ID Badge
 addHero([
  [new THREE.BoxGeometry(.075,.105,.006),HEX.dark,0,0,0],
  [new THREE.BoxGeometry(.068,.096,.007),HEX.card,0,0,.001],
  [new THREE.BoxGeometry(.066,.020,.008),HEX.sweater,0,.034,.001],
  [new THREE.BoxGeometry(.018,.024,.010),HEX.brass,0,.056,0],
 ],-.65,4.55,-2.35,15.5,8.2,11.0,.008,-Math.PI/2,0);
 // Torn Leather Work Belt & Brass Frame Buckle
 addHero([
  [new THREE.BoxGeometry(.34,.044,.012),HEX.leather,0,0,0,.15,.2,.1],
  [new THREE.BoxGeometry(.062,.056,.018),HEX.brass,.15,0,0],
 ],1.45,4.35,1.95,-11.2,13.5,-8.8,.018,Math.PI/2-.15,.2);
 // Whetstone Leather Holster
 addHero([
  [new THREE.CylinderGeometry(.032,.026,.13,8),HEX.leather,0,0,0],
  [new THREE.CylinderGeometry(.016,.016,.06,8),HEX.card,0,.065,0],
 ],2.55,3.85,.65,10.4,-12.1,9.6,.030,1.35,.4);
 // Brass Field Wristwatch
 addHero([
  [new THREE.TorusGeometry(.042,.007,6,12),HEX.leather,0,0,0],
  [new THREE.CylinderGeometry(.020,.020,.010,10),HEX.brass,0,.042,0],
 ],-1.35,3.95,2.25,-14.2,11.4,13.2,.015,Math.PI/2,0);
 // Brass Master Keyring
 addHero([
  [new THREE.TorusGeometry(.024,.004,6,12),HEX.brass,0,0,0],
  [new THREE.BoxGeometry(.010,.055,.005),HEX.brass,-.012,-.035,0,0,0,-.22],
  [new THREE.BoxGeometry(.010,.062,.005),HEX.brass,.004,-.038,0],
  [new THREE.BoxGeometry(.010,.050,.005),HEX.brass,.018,-.033,0,0,0,.25],
 ],.95,4.25,-2.15,16.4,14.2,-12.6,.012,Math.PI/2,0);
 // Superintendent Duty Clipboard & Brass Whistle
 addHero([
  [new THREE.BoxGeometry(.16,.22,.009),HEX.leather,0,0,0],
  [new THREE.BoxGeometry(.135,.185,.006),HEX.card,0,-.008,.006],
  [new THREE.BoxGeometry(.065,.024,.016),HEX.brass,0,.095,.008],
 ],-.25,4.95,1.85,-12.8,9.6,10.4,.010,-Math.PI/2,.12);
 // Championship Head-Groundskeeper Cap with Gold Visor Trim
 addHero([
  [new THREE.CylinderGeometry(.092,.106,.078,10),HEX.sweater,0,.016,0],
  [new THREE.SphereGeometry(.094,10,6),HEX.sweater,0,.038,0],
  [new THREE.BoxGeometry(.152,.010,.105),HEX.dark,0,-.016,.098,.14,0,0],
  [new THREE.BoxGeometry(.115,.008,.014),HEX.brass,0,-.008,.056],
 ],.45,6.05,-.95,11.6,14.8,-9.4,.044,.18,2.78);
 // Popped Padded Leather Groundskeeping Work Glove
 addHero([
  [new THREE.BoxGeometry(.088,.034,.115),HEX.tanLeather,0,0,.01],
  [new THREE.BoxGeometry(.032,.026,.065),HEX.tanLeather,.052,-.004,.02,0,.38,0],
  [new THREE.BoxGeometry(.094,.040,.048),HEX.sweater,0,.003,-.068],
 ],-1.75,4.65,-.45,13.4,-11.8,10.2,.018,.06,.24);

 const makeBallistic=(count,speedMin,speedMax,upMin,upMax,drag,bounce,restH,grav=9.8,ampBase=.04,vortexBase=0)=>Array.from({length:count},(_,i)=>{
  const ang=i*2.39996+.37;
  // Two-tier fountain choreography: 1/3 soar into a central floodlit geyser crown while 2/3 sweep out in a swirling skirt!
  const fountain=vortexBase>0&&(i%3===0);
  const rawSpd=speedMin+((i*17+i*i*3)%19)/18*(speedMax-speedMin);
  const spd=rawSpd*(fountain?.56:1.06);
  const vy=(upMin+((i*23+i*7)%17)/16*(upMax-upMin))*(fountain?1.32:1);
  const species=i%4;
  const widthMul=species===0?.72:species===1?1.34:species===2?1.04:.88;
  const lenMul=species===0?.94:species===1?.88:species===2?1.28:1.10;
  return {
   vx:Math.cos(ang)*spd,vy,vz:Math.sin(ang)*spd,
   y0:.32+((i*7)%8)*.085,
   drag,bounce,restH,grav,
   vortex:vortexBase?vortexBase*(fountain?1.35:.85)*(.78+((i*5)%7)*.09):0,
   flutterAmp:ampBase+((i*13)%6)*(ampBase*.52),
   flutterFreq:6.5+((i*11)%9)*1.25,
   flutterPhase:(i*1.7)%6.28,
   sx:(.80+((i*11)%7)*.11)*widthMul,sy:(.78+((i*13)%6)*.13)*lenMul,sz:.80+((i*19)%7)*.11,
   rx:((i%2)?1:-1)*(9+(i%5)*2.6),ry:(7+(i%7)*2.2),rz:((i%3)?-1:1)*(8+(i%4)*2.8),
  };
 });
 // 560 swirling multi-species dew-tipped grass blades
 const bladeSpecs=makeBallistic(BLADE_COUNT,1.0,7.1,2.2,6.4,1.56,.06,.014,4.5,.052,.78);
 // 64 medium-weight 3D clover & root-crown sod tufts
 const tuftSpecs=makeBallistic(TUFT_COUNT,1.2,4.9,2.9,6.0,.58,.28,.018,9.4,.025,.22);
 // 96 spinning 3D meadow wildflower, daisy & clover blooms
 const flowerSpecs=makeBallistic(FLOWER_COUNT,1.1,6.2,2.4,6.2,1.62,.10,.032,4.2,.062,.88);
 // 144 ultra-light floating dandelion seed-fluff parachutes (towering helical canopy floating for 8.5+ seconds!)
 const fluffSpecs=makeBallistic(FLUFF_COUNT,1.6,6.8,2.0,6.2,2.42,.02,.014,1.16,.18,1.18);
 // 48 unfurling S-curved ribbon-grass & yarn streamers
 const ribbonSpecs=makeBallistic(RIBBON_COUNT,1.2,5.6,2.6,6.4,1.72,.05,.020,3.8,.085,1.05);
 // 64 crisp sandy-loam divot granules, seed panicles & popped brass buttons
 const granuleSpecs=makeBallistic(GRANULE_COUNT,1.6,5.8,2.6,6.1,.72,.32,.014,10.4,.012,0);
 // 24 torn cable-knit sweater, shirt & canvas grass-catcher scraps
 const shredSpecs=makeBallistic(SHRED_COUNT,1.1,4.0,2.7,5.4,1.38,.08,.016,7.0,.055,.45);

 const _bState={wx:0,wz:0,h:0,spinT:0,settle:0};
 function evalBallistic(ox,oy,spec,age,reduced){
  const t=reduced?10:Math.max(0,age);
  const g=spec.grav||9.8,drag=spec.drag;
  const yStart=spec.y0??.42;
  const disc=spec.vy*spec.vy+2*g*Math.max(0,yStart-spec.restH);
  const t1=(spec.vy+Math.sqrt(disc))/g;
  const vy2=spec.vy*spec.bounce;
  const t2=vy2>.22?2*vy2/g:0;
  const vy3=vy2*spec.bounce;
  const t3=vy3>.16?2*vy3/g:0;
  const tStop=t1+t2+t3;
  const tMove=Math.min(t,tStop);
  const hd=(1-Math.exp(-drag*tMove))/drag;
  const settle=t>=t1?clamp((t-t1)/Math.max(.16,t2+t3+.08),0,1):0;
  const air=(1-settle)*(spec.flutterAmp||0);
  const breezeDrift=air>0?tMove*.24*(spec.flutterAmp||0):0;
  const flX=air?Math.sin(tMove*spec.flutterFreq+spec.flutterPhase)*air+breezeDrift:0;
  const flZ=air?Math.cos(tMove*(spec.flutterFreq*.81)+spec.flutterPhase)*air:0;
  let dx=spec.vx*hd+flX,dz=spec.vz*hd+flZ;
  if(spec.vortex){
   const theta=spec.vortex*Math.log(1+tMove*2.8);
   const cs=Math.cos(theta),sn=Math.sin(theta);
   const rx=dx*cs-dz*sn,rz=dx*sn+dz*cs;
   dx=rx;dz=rz;
  }
  const wx=ox+dx,wy=oy-dz;
  const gh=groundHeight({x:wx,y:wy})+spec.restH;
  let h;
  if(t<t1)h=gh-spec.restH+yStart+spec.vy*t-.5*g*t*t;
  else if(t<t1+t2){const u=t-t1;h=gh+vy2*u-.5*g*u*u;}
  else if(t<tStop){const u=t-t1-t2;h=gh+vy3*u-.5*g*u*u;}
  else h=gh;
  _bState.wx=wx;_bState.wz=-wy;_bState.h=Math.max(gh,h);_bState.spinT=tMove;_bState.settle=settle;
  return _bState;
 }

 let settled=false,settledX=NaN,settledY=NaN;
 const api={
  group,
  update(ox,oy,blastAge,reduced){
   if(blastAge<0){if(group.visible){group.visible=false;radioLedMesh.visible=false;settled=false;}return;}
   // Landed walkie-talkie LED pulses during the post-explosion radio transmission window (1.85 .. 6.4s)
   const radioLive=!reduced&&blastAge>=1.82&&blastAge<=6.35;
   if(radioLive){
    radioLedMesh.visible=true;
    const pulseLed=.75+.45*Math.sin(blastAge*19);
    radioLedMesh.scale.setScalar(pulseLed);
   }else if(radioLedMesh.visible){
    radioLedMesh.visible=false;
   }
   const atRest=reduced||blastAge>=9.4;
   if(group.visible&&settled&&atRest&&ox===settledX&&oy===settledY)return;
   group.visible=true;
   const breezeEnv=reduced?0:1-smooth((blastAge-7.2)/2.2);

   // 1. Fresh-mown multi-ring grass-clipping mounds & drifts
   for(let i=0;i<MOUND_COUNT;i++){
    const b=moundSpecs[i];
    const grow=reduced?1:smooth((blastAge-b.delay)/.22);
    const wx=ox+b.dx*grow,wy=oy+b.dy*grow,gh=groundHeight({x:wx,y:wy})+.004;
    _dummy.position.set(wx,gh,-wy);
    _dummy.rotation.set(0,b.rot,0);
    const s=Math.max(.0001,b.rad*grow);
    _dummy.scale.set(s,b.hScale*grow,s*(.84+(i%4)*.10));
    _dummy.updateMatrix();
    moundMesh.setMatrixAt(i,_dummy.matrix);
   }
   moundMesh.instanceMatrix.needsUpdate=true;

   // 2. 560 multi-species 3D curved grass blades (helical fountain + post-landing breeze quiver!)
   for(let i=0;i<BLADE_COUNT;i++){
    const sp=bladeSpecs[i],st=evalBallistic(ox,oy,sp,blastAge,reduced);
    const quiver=breezeEnv>0&&st.settle>.85&&(i%3===0)?Math.sin(blastAge*5.4+i*1.3)*.09*breezeEnv:0;
    _dummy.position.set(st.wx,st.h+Math.max(0,quiver)*.04,st.wz);
    const flatPitch=(Math.PI*.45)*st.settle+quiver;
    _dummy.rotation.set(sp.rx*st.spinT*(1-st.settle)+flatPitch,sp.ry*st.spinT+quiver*.6,sp.rz*st.spinT*(1-st.settle));
    _dummy.scale.set(sp.sx,sp.sy,sp.sz);
    _dummy.updateMatrix();
    bladeMesh.setMatrixAt(i,_dummy.matrix);
   }
   bladeMesh.instanceMatrix.needsUpdate=true;

   // 3. 64 multi-blade 3D clover & root-crown sod tufts
   for(let i=0;i<TUFT_COUNT;i++){
    const sp=tuftSpecs[i],st=evalBallistic(ox,oy,sp,blastAge,reduced);
    _dummy.position.set(st.wx,st.h,st.wz);
    const restTilt=(i%3-1)*.28;
    _dummy.rotation.set(sp.rx*st.spinT*(1-st.settle)+restTilt*st.settle,sp.ry*st.spinT,sp.rz*st.spinT*(1-st.settle));
    _dummy.scale.set(sp.sx,sp.sy,sp.sz);
    _dummy.updateMatrix();
    tuftMesh.setMatrixAt(i,_dummy.matrix);
   }
   tuftMesh.instanceMatrix.needsUpdate=true;

   // 4. 96 spinning 3D meadow wildflower, daisy & clover blooms (settle upright across the grass pile!)
   for(let i=0;i<FLOWER_COUNT;i++){
    const sp=flowerSpecs[i],st=evalBallistic(ox,oy,sp,blastAge,reduced);
    const nod=breezeEnv>0&&st.settle>.8?Math.sin(blastAge*4.1+i)*.08*breezeEnv:0;
    _dummy.position.set(st.wx,st.h,st.wz);
    const restTilt=((i%5)-2)*.14;
    _dummy.rotation.set(sp.rx*st.spinT*(1-st.settle)+restTilt*st.settle+nod,sp.ry*st.spinT,sp.rz*st.spinT*(1-st.settle));
    const fs=.88+(i%4)*.14;
    _dummy.scale.set(fs,fs,fs);
    _dummy.updateMatrix();
    flowerMesh.setMatrixAt(i,_dummy.matrix);
   }
   flowerMesh.instanceMatrix.needsUpdate=true;

   // 5. 144 floating 4-vaned dandelion seed-fluff parachutes (spiral canopy!)
   for(let i=0;i<FLUFF_COUNT;i++){
    const sp=fluffSpecs[i],st=evalBallistic(ox,oy,sp,blastAge,reduced);
    const sway=breezeEnv>0?Math.sin(blastAge*3.2+sp.flutterPhase)*.26*(1-.5*st.settle)*breezeEnv:0;
    _dummy.position.set(st.wx,st.h,st.wz);
    _dummy.rotation.set(sway+.35*st.settle,blastAge*2.4+sp.flutterPhase,Math.cos(blastAge*2.7+sp.flutterPhase)*.24*(1-st.settle));
    const fs=.84+(i%5)*.14;
    _dummy.scale.set(fs,fs,fs);
    _dummy.updateMatrix();
    fluffMesh.setMatrixAt(i,_dummy.matrix);
   }
   fluffMesh.instanceMatrix.needsUpdate=true;

   // 6. 48 unfurling 3D helical ribbon-grass & yarn streamers
   for(let i=0;i<RIBBON_COUNT;i++){
    const sp=ribbonSpecs[i],st=evalBallistic(ox,oy,sp,blastAge,reduced);
    _dummy.position.set(st.wx,st.h,st.wz);
    const flatPitch=(-Math.PI*.48)*st.settle;
    _dummy.rotation.set(sp.rx*st.spinT*(1-st.settle)+flatPitch,sp.ry*st.spinT*1.3,sp.rz*st.spinT*(1-st.settle));
    _dummy.scale.set(1,sp.sy,1);
    _dummy.updateMatrix();
    ribbonMesh.setMatrixAt(i,_dummy.matrix);
   }
   ribbonMesh.instanceMatrix.needsUpdate=true;

   // 7. 64 sandy-loam divot granules, seed panicles & popped brass buttons
   for(let i=0;i<GRANULE_COUNT;i++){
    const sp=granuleSpecs[i],st=evalBallistic(ox,oy,sp,blastAge,reduced);
    _dummy.position.set(st.wx,st.h,st.wz);
    _dummy.rotation.set(sp.rx*st.spinT*(1-st.settle),sp.ry*st.spinT,sp.rz*st.spinT*(1-st.settle));
    const isButton=i%7===4;
    _dummy.scale.set(isButton?.72:sp.sx*.78,isButton?.26:sp.sy*.65,isButton?.72:sp.sz*.78);
    _dummy.updateMatrix();
    granuleMesh.setMatrixAt(i,_dummy.matrix);
   }
   granuleMesh.instanceMatrix.needsUpdate=true;

   // 8. 24 tattered sweater, shirt & canvas scraps
   for(let i=0;i<SHRED_COUNT;i++){
    const sp=shredSpecs[i],st=evalBallistic(ox,oy,sp,blastAge,reduced);
    _dummy.position.set(st.wx,st.h,st.wz);
    const pitch=(sp.rx*st.spinT)*(1-st.settle)+(-Math.PI/2)*st.settle;
    const roll=(sp.rz*st.spinT)*(1-st.settle);
    _dummy.rotation.set(pitch,sp.ry*st.spinT,roll);
    _dummy.scale.set(sp.sx,sp.sy,sp.sz);
    _dummy.updateMatrix();
    shredMesh.setMatrixAt(i,_dummy.matrix);
   }
   shredMesh.instanceMatrix.needsUpdate=true;

   // 9. 11 merged hero groundskeeper gear props
   for(let i=0;i<heroProps.length;i++){
    const hp=heroProps[i],st=evalBallistic(ox,oy,hp.spec,blastAge,reduced);
    hp.mesh.position.set(st.wx,st.h,st.wz);
    const rx=hp.spinX*st.spinT*(1-st.settle)+hp.restPitch*st.settle;
    const rz=hp.spinZ*st.spinT*(1-st.settle)+hp.restRoll*st.settle;
    hp.mesh.rotation.set(rx,hp.spinY*st.spinT,rz);
   }

   settled=atRest;settledX=ox;settledY=oy;
  },
  dispose(){
   group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
   Object.values(mats).forEach(m=>m.dispose());
   group.removeFromParent();
  }
 };
 // Pre-populate all instanced transform buffers (including radioLedMesh!) so startup warmup compiles every program cleanly.
 radioLedMesh.visible=true;
 api.update(4,89,.25,false);
 group.visible=false;radioLedMesh.visible=false;settled=false;
 return api;
}

// Three-Act Defeat Sequence (`j.phase === 'down'`, `d = e.downAge`):
// Act I  (`0 .. 1.55s`): Dramatic 3rd-hit chest reel, knee-buckle clutch, skyward reach & heavy timber-fall onto his back!
// Act II (`1.55 .. 4.20s`): Grotesque pressurized multi-bone inflation (`2.4x` gut/chest!) + accelerating convulsions!
// Act III (`>= 4.20s`): Cataclysmic rupture — Joe's bloated body vanishes into the 3D ballistic explosion & crater!
export function applyDramaticDefeatAndBloat({e,j,reduced,actor,bones,arms,legs,standOnGround,solveTwoBoneGrip,solveNaturalArm,recordHand,explosion,setBodyVisible}){
 const d=e.downAge||0;
 if(d>=EXPLODE_AT){
  setBodyVisible(false);
  actor.position.set(j.x,groundHeight(j),-j.y);
  actor.rotation.set(0,-j.yaw,0);
  actor.updateMatrixWorld(true);
  explosion.update(j.x,j.y,d-EXPLODE_AT,reduced);
  return 'exploded';
 }
 setBodyVisible(true);
 explosion.update(j.x,j.y,-1,reduced);

 if(reduced){
  standOnGround(j);
  actor.rotation.order='YXZ';
  actor.rotation.set(-Math.PI/2,-j.yaw+.95,0);
  actor.position.y=groundHeight(j)+.24;
  actor.updateMatrixWorld(true);
  return 'down';
 }

 const spine=bones.get('Spine'),chest=bones.get('Chest'),head=bones.get('Head');
 const fallEase=fallRaw=>fallRaw*fallRaw*(3-2*fallRaw);
 // Act I (`d < 1.55s`): Reel -> Knee-buckle clutch -> Corkscrew timber-fall onto his back (`rotation.x -> -Math.PI/2`, `yaw + 0.95` broadside to player!)
 if(d<BLOAT_START){
  const whip=pulse(d,0,.36);
  const kneel=band(d,.22,.62)*(1-band(d,.92,1.22));
  const fallRaw=band(d,.86,1.38),fk=fallEase(fallRaw);
  const bounce=d>1.38?Math.abs(Math.sin((d-1.38)*19))*Math.exp(-(d-1.38)*11)*.09:0;
  const fallAngle=-Math.PI/2*fk+bounce;

  const groundBlend=1-band(d,.86,1.16);
  const sway=Math.sin(d*8.5)*.08*kneel;
  standOnGround(j,{
   x:sway*groundBlend,
   y:-(.08*whip+.30*kneel)*groundBlend,
   z:(.12*whip+.08*kneel)*groundBlend,
  });

  const baseGround=groundHeight(j);
  actor.rotation.order='YXZ';
  actor.rotation.set(.18*kneel*(1-fallRaw)+fallAngle,-j.yaw+.95*fk,sway*.45*(1-fallRaw));
  // With `Rx = -pi/2`, Joe's back (`+Z ~ 0.36m`) maps to `-Y`, so `baseGround + 0.36m` rests his shoulders & spine flush on TOP of the grass!
  actor.position.y=actor.position.y*groundBlend+(baseGround+.36+bounce*.35)*(1-groundBlend);

  if(spine){
   spine.rotateX(-.18*whip+.28*kneel*(1-fallRaw)-.06*fallRaw);
   spine.rotateY(.25*whip+sway*1.2);
  }
  if(chest){
   chest.rotateX(-.26*whip+.34*kneel*(1-fallRaw)-.08*fallRaw);
   chest.rotateY(.35*whip-sway*1.4);
  }
  if(head){
   head.rotateX(-.38*whip+.22*kneel+.16*fallRaw);
   head.rotateY(Math.sin(d*14)*.18*kneel);
  }
  actor.updateMatrixWorld(true);

  const hTarget=[new THREE.Vector3(),new THREE.Vector3()],hPole=[new THREE.Vector3(),new THREE.Vector3()],hQuat=new THREE.Quaternion();
  for(let idx=0;idx<arms.length;idx++){
   const a=arms[idx];if(!a.upper||!a.lower||!a.hand)continue;
   const s=a.side;
   const lx=s*(.52*whip+.10*kneel+.48*fallRaw+.30*(1-whip-kneel)*(1-fallRaw));
   const ly=1.48*whip+1.16*kneel+1.18*fallRaw+.87*(1-Math.min(1,whip+kneel+fallRaw));
   const lz=.04*whip+.02*kneel+.22*fallRaw+.22*(1-Math.min(1,whip+kneel+fallRaw));
   actor.localToWorld(hTarget[idx].set(lx,ly,lz));
   clampTwoBoneTarget(a.upper,a.lower,a.hand,hTarget[idx]);
   hPole[idx].set(s*.82,-.48,.28).transformDirection(actor.matrixWorld);
   if(solveNaturalArm){
    solveNaturalArm(a,hTarget[idx],hPole[idx],[-.35*whip-.20*fallRaw,0,s*.22*whip]);
   }else{
    a.hand.getWorldQuaternion(hQuat);
    solveTwoBoneGrip(a.upper,a.lower,a.hand,hTarget[idx],hPole[idx],hQuat);
   }
   recordHand(s,hTarget[idx],a.hand);
  }
  return 'collapsing';
 }

 // Act II (`1.55 .. 4.20s`): Grotesque Convulsing Pressurized Bloat on His Back!
 // Non-cascading radial girth inflation (`scale.y = 1` + inverse parent compensation on Head & Arms)
 // keeps Joe human-length on the grass while his gut, chest, cheeks, and limbs grotesquely balloon!
 const u=clamp((d-BLOAT_START)/(EXPLODE_AT-BLOAT_START),0,1);
 const popSurge=band(u,.92,1.0)*.24;
 const swell=u*u*(1.85-.85*u)+.22*Math.pow(u,4)+popSurge;
 const freq=13+30*u*u;
 const tremor=Math.sin(d*freq)*(.022+.055*u)+Math.cos(d*(freq*1.37))*.024*u;
 const baseGround=groundHeight(j);

 actor.rotation.order='YXZ';
 actor.rotation.set(-Math.PI/2+tremor*.18,-j.yaw+.95+tremor*.14,Math.sin(d*(freq*.83))*.07*u);
 actor.position.set(j.x+Math.sin(d*37)*.018*u,baseGround+.36+.18*swell+Math.abs(tremor)*.14,-j.y+Math.cos(d*41)*.018*u);

 const spX=1+.62*swell,spZ=1+.76*swell;
 const chX=1+.18*swell,chZ=1+.22*swell;
 const parentX=spX*chX,parentZ=spZ*chZ;
 if(spine){
  spine.scale.set(spX,1,spZ);
  spine.rotateX(-.08*swell+tremor*.35);
  spine.rotateZ(tremor*.45);
 }
 if(chest){
  chest.scale.set(chX,1,chZ);
  chest.rotateX(-.10*swell-tremor*.30);
  chest.rotateY(tremor*.5);
 }
 if(head){
  const hdS=1+.38*swell;
  head.scale.set(hdS/parentX,1+.24*swell,hdS/parentZ);
  head.rotateX(.18+.12*swell+Math.sin(d*29)*.12*u);
  head.rotateY(Math.sin(d*23)*(.14+.22*u));
 }
 for(const side of ['L','R']){
  const ua=bones.get('UpperArm'+side),fa=bones.get('Forearm'+side),th=bones.get('Thigh'+side),sh=bones.get('Shin'+side);
  const armGirth=1+.36*swell;
  if(ua)ua.scale.set(armGirth/parentX,1,armGirth/parentZ);
  if(fa)fa.scale.set(1+.12*swell,1,1+.12*swell);
  if(th)th.scale.set(1+.40*swell,1,1+.40*swell);
  if(sh)sh.scale.set(1+.12*swell,1,1+.12*swell);
 }
 for(const a of arms){
  if(a.upper){
   a.upper.rotateZ(a.side*(.42+.36*swell+tremor*.5));
   a.upper.rotateX(-.16*swell+Math.sin(d*31+a.side)*.12*u);
  }
  if(a.lower)a.lower.rotateX(-.22+.16*swell);
 }
 for(const l of legs){
  if(l.upper){
   l.upper.rotateZ(l.side*(.18+.28*swell-tremor*.35));
   l.upper.rotateX(-.12-.20*swell+Math.cos(d*27+l.side)*.09*u);
  }
  if(l.lower)l.lower.rotateX(.20-.14*swell);
 }
 actor.updateMatrixWorld(true);
 return 'bloating';
}
