/* Evidence-driven decisions. This module never reads the live player or input. */
(() => {
  const distance=(a,b)=>Math.hypot((a.x-b.x)*.72,a.y-b.y);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function freshBacklog(){return {completed:[],keyTaken:false,drainOpened:false,discoveries:[]};}
  function fresh(){return {seen:null,velocity:{x:0,y:0},search:null,searchEvidence:null,intent:'patrol',target:null,lurkFocus:null,backlog:freshBacklog()};}
  function freshPatrol(seed){return {seed:(seed>>>0)||1,decisions:0,direction:1,recent:[],reverseCooldown:0,speed:18.5,style:'mow',lastCloseInspection:false,focusSlot:0,slotSteps:0,slotLocalSteps:0};}
  function noteObjective(brain,id,source='signal',time=0){
    const b=brain.backlog||(brain.backlog=freshBacklog());
    if(!id||b.completed.includes(id))return false;
    b.completed.push(id);b.discoveries.push({kind:'objective',id,source,time:Number(time)||0});
    return true;
  }
  function noteExitPrep(brain,route,source='signal',time=0){
    const b=brain.backlog||(brain.backlog=freshBacklog());
    if(route==='shed'&&!b.keyTaken){b.keyTaken=true;b.discoveries.push({kind:'exit',id:'shed',source,time:Number(time)||0});return true;}
    if(route==='drain'&&!b.drainOpened){b.drainOpened=true;b.discoveries.push({kind:'exit',id:'drain',source,time:Number(time)||0});return true;}
    return false;
  }
  function lurkAnchors(brain,course){
    if(!course?.objectives?.length)return [];
    const b=brain?.backlog||freshBacklog();
    if(!b.completed.length&&!b.keyTaken&&!b.drainOpened)return [];
    const open=course.objectives.filter(o=>!b.completed.includes(o.id));
    if(open.length){
      // Prioritize the earliest remaining check on the course progression while still keeping later open checks in rotation.
      return open.map((o,idx)=>({id:o.id,label:o.shortLabel||o.id,x:o.x,y:o.y,weight:idx===0?1:.62,kind:'objective'}));
    }
    const anchors=[];
    if(b.keyTaken&&course.shedExit)anchors.push({id:'shed-exit',label:'MAINTENANCE SHED',x:course.shedExit.x,y:course.shedExit.y,weight:1,kind:'exit'});
    if(b.drainOpened&&course.drainExit)anchors.push({id:'drain-exit',label:'DRAIN PASSAGE',x:course.drainExit.x,y:course.drainExit.y,weight:1,kind:'exit'});
    if(anchors.length)return anchors;
    if(course.key)anchors.push({id:'shed-key',label:'SHED KEY',x:course.key.x,y:course.key.y,weight:1,kind:'prep'});
    if(course.sprinkler)anchors.push({id:'drain-valve',label:'DRAIN VALVE',x:course.sprinkler.x,y:course.sprinkler.y,weight:.9,kind:'prep'});
    return anchors;
  }
  function minAnchorDistance(point,anchors){
    let best=Infinity;
    for(const a of anchors)best=Math.min(best,distance(point,a));
    return best;
  }
  function nearestAnchor(point,anchors){
    let best=null,bestScore=Infinity;
    for(const a of anchors){
      const s=distance(point,a)/Math.max(.4,a.weight||1);
      if(s<bestScore){bestScore=s;best=a;}
    }
    return best;
  }
  function selectFocusAnchor(roam,anchors,origin){
    if(!anchors.length)return null;
    if(anchors.length===1){roam.focusSlot=0;roam.slotSteps=0;roam.slotLocalSteps=0;return anchors[0];}
    let slot=(roam.focusSlot||0)%anchors.length;
    let current=anchors[slot],dist=distance(origin,current);
    if(slot===0){
      if(dist<=95)roam.slotSteps=(roam.slotSteps||0)+1;
      if((roam.slotSteps||0)>8){
        roam.focusSlot=1;roam.slotSteps=0;roam.slotLocalSteps=0;roam.lastCloseInspection=false;
        slot=1;
      }
    }else{
      roam.slotSteps=(roam.slotSteps||0)+1;
      if(dist<=95)roam.slotLocalSteps=(roam.slotLocalSteps||0)+1;
      if((roam.slotLocalSteps||0)>2||(roam.slotSteps||0)>6){
        roam.focusSlot=0;roam.slotSteps=0;roam.slotLocalSteps=0;roam.lastCloseInspection=false;
        slot=0;
      }
    }
    return anchors[slot];
  }
  function pickAnchorPost(anchor,origin,roll,minR,maxR,clear){
    const base=roll()*Math.PI*2,midR=(minR+maxR)*.5;
    for(const r of [midR,minR,maxR]){
      for(let k=0;k<12;k++){
        const a=base+k*(Math.PI*2/12);
        const p={x:clamp(anchor.x+Math.cos(a)*r/.72,-106,106),y:clamp(anchor.y+Math.sin(a)*r,8,714)};
        const da=distance(anchor,p);
        if(da>=minR-.5&&da<=maxR+2&&distance(origin,p)>11&&(!clear||clear(p)))return p;
      }
    }
    return null;
  }
  function orbitMultiplier(point,origin,anchors,focusAnchor=null){
    if(!anchors.length)return 1;
    const primary=focusAnchor||anchors[0];
    const originPrimary=distance(origin,primary),pointPrimary=distance(point,primary);
    if(originPrimary>95){
      const gain=originPrimary-pointPrimary;
      return gain>5?2.2+clamp(gain/18,0,2.8):gain<-5?.08:.45;
    }
    let best=.06;
    for(const a of anchors){
      const d=distance(point,a),from=distance(origin,a),w=a===primary?1:(a.weight||.6);
      // Course units (1 unit = 0.16m; Joe sight is 22-43u). Orbit 20-85u so Joe is a real visual/audible threat without camping <24u twice.
      const ring=d<24?(from<28?.12:2.2*w):d<=78?3.1*w:d<=112?(1.6-(d-78)/34*1.1)*w:.06;
      if(ring>best)best=ring;
    }
    return best;
  }
  function alignPatrolDirection(roam,route,current,anchors,blocked=false,focusAnchor=null){
    if(!anchors.length||!route.length)return;
    const n=route.length,wrap=i=>(i+n)%n,origin=route[current],primary=focusAnchor||anchors[0];
    const dCurr=distance(origin,primary);
    const dFwd=distance(route[wrap(current+roam.direction)],primary);
    const dRev=distance(route[wrap(current-roam.direction)],primary);
    if(dCurr>92&&dRev+6<dFwd){roam.direction*=-1;roam.reverseCooldown=Math.max(roam.reverseCooldown,3);}
    else if(!blocked&&dCurr<=92&&dFwd>105&&dRev<=92){roam.direction*=-1;roam.reverseCooldown=Math.max(roam.reverseCooldown,3);}
  }
  function nearestRouteIndex(route,point,clear){
    let best=0,bestDist=Infinity;
    for(let i=0;i<route.length;i++){
      if(clear&&!clear(route[i]))continue;
      const d=distance(point,route[i]);
      if(d<bestDist){bestDist=d;best=i;}
    }
    return best;
  }
  function patrol(brain,route,current,clear,blocked=false,course=null,currentPoint=null){
    const roam=brain.roam||(brain.roam=freshPatrol(1));
    const anchors=lurkAnchors(brain,course);
    // Randomness is consumed only at a waypoint decision, never while moving.
    const roll=()=>{let x=roam.seed;x^=x<<13;x^=x>>>17;x^=x<<5;roam.seed=x>>>0;return roam.seed/4294967296;};
    const n=route.length,origin=currentPoint||route[current],wrap=i=>(i+n)%n;
    roam.recent.push(current);if(roam.recent.length>6)roam.recent.shift();
    roam.reverseCooldown=Math.max(0,roam.reverseCooldown-1);
    const focusAnchor=selectFocusAnchor(roam,anchors,origin);
    const focusDist=focusAnchor?distance(origin,focusAnchor):Infinity;
    if(anchors.length)alignPatrolDirection(roam,route,current,anchors,blocked,focusAnchor);
    else if(!blocked&&!roam.reverseCooldown&&roll()<.18){roam.direction*=-1;roam.reverseCooldown=4;}

    // Direct station inspection & elastic swing-out when inside an uncollected objective's zone.
    if(focusAnchor&&!blocked&&focusDist<=95){
      const shouldInspect=!roam.lastCloseInspection&&focusDist>=26;
      const post=shouldInspect
        ? pickAnchorPost(focusAnchor,origin,roll,15,24,clear)
        : pickAnchorPost(focusAnchor,origin,roll,42,68,clear);
      if(post){
        roam.lastCloseInspection=shouldInspect;
        roam.style=shouldInspect?'inspect':'mow';
        const pause=shouldInspect?.75+roll()*.45:.45+roll()*.5;
        roam.speed=shouldInspect?20.5+roll()*3:18.5+roll()*3;
        roam.decisions++;
        const index=nearestRouteIndex(route,post,clear);
        brain.lurkFocus=focusAnchor.label;
        brain.intent='lurk-objectives';
        return {index,customTarget:post,pause,speed:roam.speed,style:roam.style,lurkFocus:brain.lurkFocus};
      }
    }

    if(anchors.length&&focusDist<=95&&!blocked&&!roam.reverseCooldown&&roll()<.24){
      const alt=minAnchorDistance(route[wrap(current-roam.direction)],anchors);
      if(alt<=95){roam.direction*=-1;roam.reverseCooldown=3;}
    }
    const candidates=[];
    const add=(index,weight)=>{if(index===current&&!currentPoint||candidates.some(c=>c.index===index)||!clear(route[index]))return;
      const age=roam.recent.lastIndexOf(index),recency=age<0?1:.08+.06*(roam.recent.length-1-age);
      const lurk=orbitMultiplier(route[index],origin,anchors,focusAnchor);
      candidates.push({index,weight:weight*recency*lurk});};
    add(wrap(current+roam.direction),4);
    if(distance(origin,route[wrap(current+roam.direction*2)])<145)add(wrap(current+roam.direction*2),1.8);
    add(wrap(current-roam.direction),.65);
    // Nearby crossing routes add local loops without long jumps across the map.
    const crossLimit=anchors.length?110:85,crossCap=anchors.length?3:2;
    const nearby=route.map((p,index)=>({index,d:distance(origin,p)})).filter(c=>c.d>16&&c.d<crossLimit&&!candidates.some(p=>p.index===c.index)).sort((a,b)=>a.d-b.d).slice(0,crossCap);
    for(const c of nearby)add(c.index,anchors.length?1.6:1.1);
    const total=candidates.reduce((sum,c)=>sum+c.weight,0);let choice=roll()*total,index=wrap(current+roam.direction);
    for(const c of candidates){index=c.index;choice-=c.weight;if(choice<=0)break;}
    const closingOnBacklog=Boolean(focusAnchor&&distance(route[index],focusAnchor)>88);
    const rhythm=roll();
    roam.style=blocked?'reroute':closingOnBacklog?'mow':rhythm<.48?'mow':rhythm<.88?'inspect':'listen';
    const rawPause=blocked?.2:closingOnBacklog?0:roam.style==='mow'?0:roam.style==='inspect'?.55+roll()*.55:1.1+roll()*.55;
    const chosenDist=focusAnchor?distance(route[index],focusAnchor):Infinity;
    const pause=chosenDist<28?Math.min(.35,rawPause):rawPause;
    roam.lastCloseInspection=chosenDist<28;
    // Hustle across dead space when relocating to remaining objectives; prowl briskly once in range.
    roam.speed=closingOnBacklog?30+roll()*3.5:anchors.length?18.5+roll()*3.2:15.5+roll()*2.8;
    roam.decisions++;
    const focus=anchors.length?(focusAnchor||nearestAnchor(route[index],anchors)):null;
    brain.lurkFocus=focus?focus.label:null;
    brain.intent=anchors.length?(chosenDist<=95?'lurk-objectives':'close-on-objectives'):'patrol';
    return {index,customTarget:null,pause,speed:roam.speed,style:roam.style,lurkFocus:brain.lurkFocus};
  }
  function resumePatrol(brain,route,joe,clear,course=null){
    if(!route?.length)return 0;
    const roam=brain.roam||(brain.roam=freshPatrol(1));
    roam.lastCloseInspection=false;
    roam.focusSlot=0;roam.slotSteps=0;roam.slotLocalSteps=0;
    const best=nearestRouteIndex(route,joe,clear);
    const anchors=lurkAnchors(brain,course);
    if(anchors.length){
      alignPatrolDirection(roam,route,best,anchors,false,anchors[0]);
      const focus=anchors[0]||nearestAnchor(route[best],anchors);
      brain.lurkFocus=focus?focus.label:null;
      if(distance(joe,focus)>92)roam.speed=31.5;
    }else brain.lurkFocus=null;
    return best;
  }
  function chooseIntercept(brain,route,joe,clear,course=null){
    if(!route?.length)return null;
    const anchors=lurkAnchors(brain,course),start=joe.patrolIndex||0;
    if(!anchors.length){
      for(let offset=0;offset<route.length;offset++){
        const index=(start+offset)%route.length,point=route[index];
        if(distance(joe,point)>18&&(!clear||clear(point)))return {index,point:{...point},score:offset,lurkFocus:null};
      }
      return null;
    }
    const primary=anchors[0],joePrimary=distance(joe,primary);
    let best=null,bestScore=-Infinity;
    for(let i=0;i<route.length;i++){
      const point=route[i],travel=distance(joe,point);
      if(travel<=22||clear&&!clear(point))continue;
      const dPrimary=distance(point,primary),anchorDist=minAnchorDistance(point,anchors);
      const ringScore=dPrimary<22?.35:dPrimary<=76?3.8-(Math.abs(dPrimary-46)/46)*.9:anchorDist<=88?2.6:0.12;
      const progress=joePrimary>95?clamp((joePrimary-dPrimary)/35,-1,3.2):0;
      const travelFit=travel<=320?1:.55;
      const score=(ringScore+progress)*travelFit;
      if(score>bestScore){
        bestScore=score;
        const focus=dPrimary<=95?primary:nearestAnchor(point,anchors);
        best={index:i,point:{...point},score:Number(score.toFixed(3)),lurkFocus:focus?focus.label:null};
      }
    }
    if(best)return best;
    for(let offset=0;offset<route.length;offset++){
      const index=(start+offset)%route.length,point=route[index];
      if(distance(joe,point)>18&&(!clear||clear(point)))return {index,point:{...point},score:offset,lurkFocus:null};
    }
    return null;
  }
  function observe(brain,point,time,kind='sight'){
    const prior=brain.seen,dt=prior?time-prior.time:0;
    if(kind==='sight'&&prior?.kind==='sight'&&dt>0&&dt<.3&&distance(prior,point)/dt<50){
      const blend=1-Math.exp(-dt*8);
      brain.velocity.x+=(point.x-prior.x)/dt*blend-brain.velocity.x*blend;
      brain.velocity.y+=(point.y-prior.y)/dt*blend-brain.velocity.y*blend;
    }else brain.velocity={x:0,y:0};
    brain.seen={x:point.x,y:point.y,time,kind};brain.search=null;brain.searchEvidence=null;
  }
  function beginSearch(brain,point,kind,time){
    // A fresh event at the same location is still new evidence. Never inherit
    // visited points, an inspection timer or player velocity from another cue.
    brain.search=null;brain.target=null;
    brain.searchEvidence={point:{x:point.x,y:point.y},kind,time,
      velocity:kind==='sight'?{...brain.velocity}:{x:0,y:0}};
  }
  function forget(brain){
    brain.seen=null;brain.velocity={x:0,y:0};brain.search=null;
    brain.searchEvidence=null;brain.target=null;brain.intent='return-to-patrol';
  }
  function pursuit(brain,joe,visible,clear){
    const seen=brain.seen;if(!seen)return null;
    let target={x:seen.x,y:seen.y};brain.intent='last-evidence';
    // Predict only during current sight, never through cover or from inputs.
    if(visible&&seen.kind==='sight'&&distance(joe,seen)>18){
      const speed=Math.hypot(brain.velocity.x*.72,brain.velocity.y),lead=Math.min(.65,8/Math.max(1,speed));
      const candidate={x:clamp(seen.x+brain.velocity.x*lead,-109,109),y:clamp(seen.y+brain.velocity.y*lead,5,717)};
      if(clear(seen,candidate)){target=candidate;brain.intent='intercept-visible';}
    }
    brain.target=target;return target;
  }
  function search(brain,anchor,joe,dt,clear){
    if(!brain.search||distance(brain.search.anchor,anchor)>8){
      const v=brain.searchEvidence?.velocity||brain.velocity,vMag=Math.hypot(v.x*.72,v.y);
      const angle=vMag>2?Math.atan2(v.y,v.x*.72):Math.atan2(anchor.y-joe.y,(anchor.x-joe.x)*.72);
      const forwardReach=vMag>2?26:18,flankReach=vMag>2?18:14;
      const points=clear(anchor)?[{x:anchor.x,y:anchor.y}]:[];
      for(const [turn,reach]of [[0,forwardReach],[Math.PI/2,flankReach],[-Math.PI/2,flankReach]]){
        const p={x:clamp(anchor.x+Math.cos(angle+turn)*reach/.72,-109,109),y:clamp(anchor.y+Math.sin(angle+turn)*reach,5,717)};
        if(clear(p))points.push(p);
      }
      brain.search={anchor:{...anchor},points,index:0,pause:0,visited:[]};
    }
    const s=brain.search;let target=s.points[s.index];
    if(!target){brain.intent='search-complete';brain.target=null;return null;}
    if(distance(joe,target)<4){
      brain.intent='inspect-evidence';s.pause+=dt;
      if(s.pause>=.45){s.visited.push({...target});s.index++;s.pause=0;}
      brain.target={...target};return {target,hold:true};
    }
    brain.intent='check-search-route';brain.target={...target};return {target,hold:false};
  }
  // A moving observed target often stays in the same corridor. Refresh that
  // final leg immediately instead of following an obsolete endpoint until A*
  // runs again. Retain all obstacle waypoints and reject an obstructed shortcut.
  function refreshRouteGoal(joe,target,clear){
    const path=joe.routePath;
    if(!path?.length||!joe.routeTarget||distance(joe.routeTarget,target)<.5)return false;
    const anchor=path.length>1?path[path.length-2]:joe;
    if(!clear(anchor,target))return false;
    path[path.length-1]={x:target.x,y:target.y};
    joe.routeTarget={x:target.x,y:target.y};
    return true;
  }
  window.RCJoeNavigation={fresh,freshBacklog,freshPatrol,noteObjective,noteExitPrep,lurkAnchors,patrol,resumePatrol,chooseIntercept,observe,pursuit,beginSearch,forget,search,refreshRouteGoal};
})();
