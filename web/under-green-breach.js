// Cinematic presentation for Joe's arrival in Under the Green:
// freezes player input on crossing ARRIVAL.triggerY, glides & zooms into the
// maintenance junction door, rattles the iron door with three escalating thumps,
// and blasts it wide open as Joe stalks out with the grass scythe.
// Pure presentation/control director: deterministic manual/Node simulations
// bypass the pre-breach hold unless `run.forceBreachCinematic` is set.
import {ARRIVAL} from './under-green-encounters.js';

const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const smooth=t=>{const x=clamp(t);return x*x*(3-2*x);};
const easeOut=t=>1-(1-clamp(t))**3;

export const BREACH_TIMING=Object.freeze({
 zoomEnd:.56,
 thumps:Object.freeze([.62,1.12,1.62]),
 burstAt:2.18,
 holdEnd:3.52,
 total:3.96,
 door:{x:ARRIVAL.spawn.x,y:43.87,height:1.42},
 vantage:{x:-3.35,y:38.4,height:1.48},
 recoil:{x:-3.05,y:37.55,height:1.45},
});

function bezier2(a,b,c,t){
 const u=1-t;
 return u*u*a+2*u*t*b+t*t*c;
}

export function breachDoorMotion(breachState,phase,age,doorSeconds,reduced=false){
 if(breachState?.active&&breachState.age<BREACH_TIMING.burstAt){
  let angle=0,flexZ=0,rollZ=0;
  const strengths=[.082,.148,.225],flexes=[.026,.046,.068];
  for(let i=0;i<BREACH_TIMING.thumps.length;i++){
   const dt=breachState.age-BREACH_TIMING.thumps[i];
   if(dt<0||dt>.46)continue;
   if(reduced){
    const pulse=Math.sin(clamp(dt/.22)*Math.PI);
    angle=Math.min(angle,-strengths[i]*.75*pulse);
    continue;
   }
   const env=Math.exp(-dt*11.5),ring=Math.max(-.22,Math.cos(dt*46));
   const hit=strengths[i]*env*(dt<.055?dt/.055:(.45+.55*Math.abs(ring)));
   angle-=hit;
   flexZ+=flexes[i]*env*Math.max(0,ring);
   rollZ+=(i%2?1:-1)*.011*env*Math.sin(dt*62);
  }
  // Strained tremble in the quiet beat between Thump 3 and the breach.
  if(!reduced&&breachState.age>1.72){
   const strain=smooth((breachState.age-1.72)/(BREACH_TIMING.burstAt-1.72));
   angle-=.032*strain+Math.sin(breachState.age*74)*.008*strain;
   flexZ+=.014*strain;
  }
  return {angle,flexZ,rollZ};
 }
 if(phase==='absent')return {angle:0,flexZ:0,rollZ:0};
 if(phase!=='enter')return {angle:-1.6,flexZ:0,rollZ:0};
 const t=clamp(age/doorSeconds);
 if(t<1){
  // Accelerating violent smash outward into its physical jamb stop (-1.6 rad).
  const slam=1-(1-t)**2.8;
  return {angle:-1.6*slam,flexZ:reduced?0:.038*(1-t),rollZ:reduced?0:-.014*Math.sin(t*Math.PI)};
 }
 if(reduced)return {angle:-1.6,flexZ:0,rollZ:0};
 const s=age-doorSeconds;
 return {
  angle:-1.6*(1-.11*Math.exp(-3.2*s)*Math.abs(Math.sin(8.5*s))),
  flexZ:0,
  rollZ:.008*Math.exp(-4.8*s)*Math.sin(19*s),
 };
}

export function createArrivalBreach(){
 let owner=null,active=false,finished=false,age=0,stage=-1;
 const origin={x:0,y:28.6,height:1.65,yaw:0,pitch:0};
 const contacts=[];
 const state={active:false,holdingSim:false,age:0,burstAt:BREACH_TIMING.burstAt,lampScale:1,flash:0,caption:'',contacts};

 function addDoorDebris(serialBase,count,spread,power){
  const dx=BREACH_TIMING.door.x,dy=BREACH_TIMING.door.y;
  for(let i=0;i<count;i++){
   const latch=i%2===0;
   contacts.push({
    time:age,
    serial:serialBase+i,
    material:i%3===0?'soil':'masonry',
    point:{
     x:latch?dx+.58+(i%3-.5)*.08:dx+((i%5)-2)*.34,
     y:dy-.08,
     height:latch?1.18+(i%3)*.14:2.76-(i%2)*.18,
    },
    normal:{x:(latch?.18:0)+((i%3)-1)*spread,y:-power,height:latch?.15:-.25},
   });
  }
 }

 function reset(run=null){
  owner=run;active=false;finished=false;age=0;stage=-1;contacts.length=0;
  state.active=false;state.holdingSim=false;state.age=0;state.lampScale=1;state.flash=0;state.caption='';
 }

 return {
  reset,
  state,
  isActive:()=>active,
  // True while world simulation (`step(run)`) should wait on the pre-burst door thumps.
  holdingSimulation:()=>active&&age<BREACH_TIMING.burstAt,
  // Inspectable from render_game_to_text() when active or completed.
  stats:()=>({active,finished,age:Math.round(age*1000)/1000,stage}),
  beginIfTriggered(run,manual=false){
   if(owner!==run)reset(run);
   if(finished||active)return false;
   if((manual&&!run.forceBreachCinematic)||run.mode!=='playing'||run.checkpoint>0)return false;
   if(run.joe.phase==='enter'&&run.joe.age<.1){
    active=true;age=0;stage=0;contacts.length=0;
    origin.x=run.player.x;origin.y=run.player.y;origin.height=run.player.eyeHeight??1.65;
    origin.yaw=run.player.yaw+(run.player.rearAngle||0);origin.pitch=run.player.pitch||0;
    run.player.speed=0;run.player.grace=Math.max(run.player.grace||0,2.4);
    state.active=true;state.holdingSim=true;state.age=0;state.lampScale=1;state.flash=0;
    state.caption='[Something heavy slams against the service door ahead]';
    return true;
   }
   if(run.joe.phase!=='absent'&&run.joe.phase!=='enter')finished=true;
   return false;
  },
  advance(run,dt,{manual=false,reduced=false,onBeat=null}={}){
   if(owner!==run)reset(run);
   if(!active)return state;
   if(run.mode!=='playing'){
    if(run.mode!=='paused'){active=false;finished=true;state.active=false;state.holdingSim=false;state.lampScale=1;state.flash=0;state.caption='';}
    return state;
   }
   if(manual&&!run.forceBreachCinematic){active=false;finished=true;state.active=false;state.holdingSim=false;return state;}
   const prev=age;age+=Math.min(.05,Math.max(0,dt));
   if(prev===0&&stage===0){stage=1;onBeat?.('zoom');}
   for(let i=0;i<BREACH_TIMING.thumps.length;i++){
    const t=BREACH_TIMING.thumps[i];
    if(prev<t&&age>=t){
     stage=2+i;
     addDoorDebris(100+i*12,3+i*2,.16,.85+i*.25);
     onBeat?.(`thump-${i+1}`);
    }
   }
   if(prev<BREACH_TIMING.burstAt&&age>=BREACH_TIMING.burstAt){
    stage=5;
    addDoorDebris(200,8,.32,1.45);
    run.player.grace=Math.max(run.player.grace||0,2.2);
    onBeat?.('burst');
   }
   // Overhead arrival-door lamp response: sputters on each thump, near-darkness before burst, flares on breach.
   let lamp=1,flash=0;
   if(!reduced){
    for(let i=0;i<BREACH_TIMING.thumps.length;i++){
     const d=age-BREACH_TIMING.thumps[i];
     if(d>=0&&d<.36){
      const dip=(.34+i*.22)*Math.exp(-d*9)*(Math.cos(d*54)>.0?1:.45);
      lamp=Math.min(lamp,Math.max(.14,1-dip));
     }
    }
    if(age>1.68&&age<BREACH_TIMING.burstAt){
     const hush=smooth((age-1.68)/(BREACH_TIMING.burstAt-1.68));
     lamp=Math.min(lamp,1-.74*hush+Math.sin(age*63)*.06*(1-hush));
    }else if(age>=BREACH_TIMING.burstAt){
     const b=age-BREACH_TIMING.burstAt;
     if(b<.18)flash=.28*(1-b/.18)**2;
     lamp=b<.09?.22:1+.55*Math.exp(-(b-.09)*3.2);
    }
   }
   state.age=age;
   state.holdingSim=age<BREACH_TIMING.burstAt;
   state.lampScale=lamp;
   state.flash=flash;
   state.caption=age<BREACH_TIMING.burstAt?'[Heavy blows hammer the iron service door]':age<BREACH_TIMING.holdEnd?'[The service door bursts open — Joe steps into the vault]':'';
   if(age>=BREACH_TIMING.total){
    active=false;finished=true;
    state.active=false;state.holdingSim=false;state.lampScale=1;state.flash=0;state.caption='';
    contacts.length=0;
    run.player.grace=Math.max(run.player.grace||0,1.1);
   }
   return state;
  },
  applyCamera(camera,run,baseFov,reduced=false){
   if(!active||owner!==run)return false;
   const p=run.player,eyeNow=p.eyeHeight??1.65;
   const startX=p.x,startY=p.y,startH=eyeNow;
   // Archway-safe control point at y=34.6 keeps the dolly clear of both x=+-3 walls and y=35 piers.
   const midX=clamp(startX*.35,-1.15,1.15),midY=Math.max(startY+1.5,34.6),midH=(startH+BREACH_TIMING.vantage.height)*.5;
   const door=BREACH_TIMING.door;

   if(reduced){
    // Calm, steady cutaway to the junction vantage without camera whip or shake.
    const inW=smooth(age/.3),outW=age>BREACH_TIMING.holdEnd?smooth((age-BREACH_TIMING.holdEnd)/(BREACH_TIMING.total-BREACH_TIMING.holdEnd)):0;
    const w=inW*(1-outW);
    const cx=startX+(BREACH_TIMING.vantage.x-startX)*w;
    const cy=startY+(BREACH_TIMING.vantage.y-startY)*w;
    const ch=startH+(BREACH_TIMING.vantage.height-startH)*w;
    const aimX=door.x,aimY=door.y,aimH=1.38;
    const targetYaw=Math.atan2(aimX-cx,aimY-cy),targetPitch=Math.atan2(aimH-ch,Math.hypot(aimX-cx,aimY-cy));
    let dyaw=targetYaw-(p.yaw+(p.rearAngle||0));dyaw=Math.atan2(Math.sin(dyaw),Math.cos(dyaw));
    const yaw=(p.yaw+(p.rearAngle||0))+dyaw*w,pitch=(p.pitch||0)+(targetPitch-(p.pitch||0))*w;
    camera.position.set(cx,ch,-cy);
    camera.rotation.set(pitch,-yaw,0,'YXZ');
    camera.fov=baseFov+(34-baseFov)*w;
    camera.updateProjectionMatrix();
    return true;
   }

   let cx,cy,ch,fov,aimX=door.x,aimY=door.y,aimH=1.34,roll=0;
   if(age<BREACH_TIMING.burstAt){
    const u=easeOut(age/BREACH_TIMING.zoomEnd);
    // Subtle slow creep closer across the three thumps.
    const creep=age>BREACH_TIMING.zoomEnd?smooth((age-BREACH_TIMING.zoomEnd)/(BREACH_TIMING.burstAt-BREACH_TIMING.zoomEnd)):0;
    const vx=BREACH_TIMING.vantage.x-.28*creep,vy=BREACH_TIMING.vantage.y+.62*creep,vh=BREACH_TIMING.vantage.height-.05*creep;
    cx=bezier2(startX,midX,vx,u);
    cy=bezier2(startY,midY,vy,u);
    ch=bezier2(startH,midH,vh,u);
    // Progressive lens tightening on each thump: 58 -> 35 -> 32.2 -> 29.4 -> 26.5.
    let zoomTarget=35;
    for(let i=0;i<BREACH_TIMING.thumps.length;i++){
     if(age>=BREACH_TIMING.thumps[i])zoomTarget-=2.8*easeOut((age-BREACH_TIMING.thumps[i])/.38);
    }
    fov=baseFov+(zoomTarget-baseFov)*u;
    // Focus slightly toward the straining brass latch during the thumps.
    aimX=door.x+.36*creep;aimH=1.28-.04*creep;
   }else if(age<BREACH_TIMING.holdEnd){
    const b=age-BREACH_TIMING.burstAt,recoilT=easeOut(b/.34);
    const fromX=BREACH_TIMING.vantage.x-.28,fromY=BREACH_TIMING.vantage.y+.62,fromH=BREACH_TIMING.vantage.height-.05;
    cx=fromX+(BREACH_TIMING.recoil.x-fromX)*recoilT;
    cy=fromY+(BREACH_TIMING.recoil.y-fromY)*recoilT;
    ch=fromH+(BREACH_TIMING.recoil.height-fromH)*recoilT;
    fov=26.6+7.2*recoilT;
    // Track Joe as he steps out through the breached doorway with the scythe.
    const track=smooth((b-.12)/1.1);
    aimX=door.x+.36*(1-track)+(run.joe.x-door.x)*track;
    aimY=door.y+(run.joe.y-door.y)*track*.85;
    aimH=1.24+.22*track;
    roll=-.024*Math.exp(-b*3.5);
   }else{
    const rT=smooth((age-BREACH_TIMING.holdEnd)/(BREACH_TIMING.total-BREACH_TIMING.holdEnd));
    const u=1-rT;
    cx=bezier2(startX,midX,BREACH_TIMING.recoil.x,u);
    cy=bezier2(startY,midY,BREACH_TIMING.recoil.y,u);
    ch=bezier2(startH,midH,BREACH_TIMING.recoil.height,u);
    fov=baseFov+(33.8-baseFov)*u;
    aimX=run.joe.x;aimY=run.joe.y;aimH=1.46;
   }

   // Damped physical camera impact punches on each thump and the breach shockwave.
   let shakeX=0,shakeY=0,shakeRoll=0;
   const thumpPowers=[.014,.024,.036];
   for(let i=0;i<BREACH_TIMING.thumps.length;i++){
    const d=age-BREACH_TIMING.thumps[i];
    if(d>=0&&d<.38){
     const k=thumpPowers[i]*Math.exp(-d*12);
     shakeX+=Math.sin(d*78+i)*k;
     shakeY+=Math.cos(d*92)*k*.75;
     shakeRoll+=(i%2?1:-1)*Math.sin(d*64)*k*.95;
    }
   }
   if(age>=BREACH_TIMING.burstAt){
    const d=age-BREACH_TIMING.burstAt;
    if(d<.65){
     const k=.052*Math.exp(-d*6.8);
     shakeX+=Math.sin(d*86)*k;
     shakeY+=Math.cos(d*74)*k*.85;
     shakeRoll+=Math.sin(d*58+.6)*k*1.15;
    }
   }

   const targetYaw=Math.atan2(aimX-cx,aimY-cy);
   const targetPitch=Math.atan2(aimH-ch,Math.max(.5,Math.hypot(aimX-cx,aimY-cy)));
   const blendIn=age<BREACH_TIMING.zoomEnd?easeOut(age/.36):age>BREACH_TIMING.holdEnd?1-smooth((age-BREACH_TIMING.holdEnd)/(BREACH_TIMING.total-BREACH_TIMING.holdEnd)):1;
   const playerYaw=p.yaw+(p.rearAngle||0),playerPitch=p.pitch||0;
   let dyaw=targetYaw-playerYaw;dyaw=Math.atan2(Math.sin(dyaw),Math.cos(dyaw));
   const yaw=playerYaw+dyaw*blendIn;
   const pitch=playerPitch+(targetPitch-playerPitch)*blendIn;

   camera.position.set(cx+shakeX,ch+shakeY,-cy);
   camera.rotation.set(pitch+shakeY*.35,-yaw+shakeX*.25,roll+shakeRoll,'YXZ');
   camera.fov=fov;
   camera.updateProjectionMatrix();
   return true;
  },
 };
}
