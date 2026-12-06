import {WATER_TIMING,recurringSafeWindow} from './under-green-water-state.js';
import {navigationPoints,WATERS,inWater,waterState,solid,distance,wrap,lineClear,waterLocal} from './under-green-course.js';
import {createStableSearchQueue} from './stable-search-queue.js';

// Joe knows the irrigation plant's repeatable cycles, not the unseen player's
// position. Plan whole bank-to-bank crossings; a temporarily green first metre
// is not sufficient reason to walk into a discharge he cannot clear.
const directions=[[0,1],[1,0],[0,-1],[-1,0]],clearance=.6,reserve=.25;
let graph,search;

// The graph and search workspace belong to the fixed course, not an encounter.
// Build them behind the loading gate; subsequent retries reuse the same data.
export function prepareJoeNavigation(){
 const nodes=courseGraph();
 if(!search){
  const count=nodes.length*4;
  search={queue:createStableSearchQueue(count),cost:new Float64Array(count),previous:new Int32Array(count),edges:new Array(count),heuristic:new Float64Array(nodes.length),gateBlocked:Uint8Array.from(nodes,n=>Number(solid(n,.8,true))),wallPenalty:Float32Array.from(nodes,n=>solid(n,1.08)?.56:solid(n,1.38)?.14:0)};
 }
 return nodes.length;
}

// A dry shortcut must not bypass a planned crossing, even during low flow.
// Segment/rectangle clipping catches a water bed between distant endpoints.
function touchesWater(from,to,water){
 const a=waterLocal(from,water),b=waterLocal(to,water);
 let near=0,far=1;
 for(const [axis,half]of [['x',water.width/2+clearance],['y',water.depth/2+clearance]]){
  const delta=b[axis]-a[axis];
  if(Math.abs(delta)<1e-9){if(Math.abs(a[axis])>half)return false;continue;}
  let enter=(-half-a[axis])/delta,leave=(half-a[axis])/delta;
  if(enter>leave)[enter,leave]=[leave,enter];
  near=Math.max(near,enter);far=Math.min(far,leave);if(near>far)return false;
 }
 return true;
}

export function clearDryPursuitLine(from,to,gate=false,radius=.8){
 return !WATERS.some(w=>touchesWater(from,to,w))&&lineClear(from,to,radius,gate);
}

// Caller supplies fresh observed evidence only. Stop short enough that a
// player beside a wall still has a reachable approach, then use the normal
// committed attack rather than steering the body into the player's position.
export function visibleApproachTarget(from,observed,gate=false,radius=.8){
 const gap=distance(from,observed);if(gap<=1.25)return null;
 const scale=(gap-1.25)/gap,target={x:from.x+(observed.x-from.x)*scale,y:from.y+(observed.y-from.y)*scale};
 return clearDryPursuitLine(from,target,gate,radius)?target:null;
}

// Cut the angle along freshly witnessed player motion across clear dry floor.
// Never samples hidden positions; falls back to direct approach if occluded.
export function visibleInterceptTarget(from,observed,velocity,gate=false){
 const gap=distance(from,observed);
 if(velocity&&gap>2.4){
  const speed=Math.hypot(velocity.x,velocity.y);
  if(speed>.6){
   const lead=Math.min(.42,Math.min(2.0,gap*.32)/speed);
   const predicted={x:observed.x+velocity.x*lead,y:observed.y+velocity.y*lead};
   if(clearDryPursuitLine(observed,predicted,gate,.72)&&clearDryPursuitLine(from,predicted,gate,1.02)){
    const approach=visibleApproachTarget(from,predicted,gate);
    if(approach&&clearDryPursuitLine(from,approach,gate,1.02))return approach;
   }
  }
 }
 return visibleApproachTarget(from,observed,gate,1.02);
}

// Find a nearby open dry corridor node that lets a corner-pinched Joe step into
// breathing room without turning his carried scythe into the same wall.
export function findUnstickTarget(joe,goal,time,{bypass=false,bypassAt=-99,gate=false,weaponClearFn=null,avoid=[]}={}){
 const nodes=courseGraph();
 const avoidList=Array.isArray(avoid)?avoid:avoid?[avoid]:[];
 const arcClear=(fromYaw,toYaw)=>{
  if(!weaponClearFn)return true;
  const checkDir=dir=>{
   const delta=((toYaw-fromYaw)*dir%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
   const steps=Math.max(1,Math.ceil(delta/.16));
   for(let i=1;i<=steps;i++)if(!weaponClearFn({...joe,yaw:wrap(fromYaw+dir*delta*i/steps)}))return false;
   return true;
  };
  return checkDir(1)||checkDir(-1);
 };
 let best=null,bestScore=Infinity;
 for(const n of nodes){
  const d=distance(joe,n);
  if(d<.85||d>5.2)continue;
  if(gate&&solid(n,.8,true))continue;
  if(avoidList.some(a=>distance(n,a)<1.0))continue;
  if(WATERS.some(w=>waterState(w,time,bypass,bypassAt).danger&&inWater(n,w,.65)))continue;
  if(!clearDryPursuitLine(joe,n,gate,.72))continue;
  const heading=Math.atan2(n.x-joe.x,n.y-joe.y);
  const turn=Math.abs(wrap(heading-(joe.yaw||0)));
  let turnClear=true;
  if(weaponClearFn){
   const stepPt={x:joe.x+Math.sin(heading)*Math.min(.25,d),y:joe.y+Math.cos(heading)*Math.min(.25,d)};
   turnClear=arcClear(joe.yaw||0,heading)&&weaponClearFn({...joe,...stepPt,yaw:heading});
  }
  const openMargin=!solid(n,1.2,gate)?0:!solid(n,1.0,gate)?1.2:2.6;
  const goalTerm=goal?distance(n,goal)*.22:0;
  const score=(turnClear?0:12)+openMargin+turn*.75+d*.35+goalTerm;
  if(score<bestScore){bestScore=score;best={x:n.x,y:n.y};}
 }
 return best;
}

// Search the continuation of witnessed movement, then nearby branches. Each
// probe is clipped against walkable dry ground; it never samples the player.
export function localSearchTarget(origin,heading,index,gate=false){
 const turns=[0,Math.PI/2,-Math.PI/2];
 if(index>=turns.length)return null;
 const angle=heading+turns[index];let target=null;
 for(let d=.5;d<=5;d+=.5){
  const point={x:origin.x+Math.sin(angle)*d,y:origin.y+Math.cos(angle)*d};
  if(!clearDryPursuitLine(origin,point,gate))break;
  if(d>=1.5)target=point;
 }
 return target;
}

export function smoothJoeRoute(from,route,gate=false,radius=.8,preferRadius=radius){
 const result=[];let anchor=from,index=0;
 while(index<route.length){
  let next=index;
  // Keep every crossing endpoint and its approach. Timing is still checked
  // at the bank using actual arrival time after any shortened dry approach.
  if(!route[index].crossing){
   let wideNext=-1;
   for(let i=index+1;i<route.length&&!route[i].crossing;i++){
    if(preferRadius>radius&&clearDryPursuitLine(anchor,route[i],gate,preferRadius))wideNext=i;
    else if(wideNext<0&&clearDryPursuitLine(anchor,route[i],gate,radius))next=i;
   }
   if(wideNext>=0)next=wideNext;
  }
  result.push(route[next]);anchor=route[next];index=next+1;
 }
 result.destination=route.destination;
 return result;
}
function collapseCollinear(route){
 const result=[];
 for(let i=0;i<route.length;i++){
  const prev=result.at(-1),curr=route[i],next=route[i+1];
  if(prev&&next&&!curr.crossing&&!next.crossing){
   const dx1=Math.sign(curr.x-prev.x),dy1=Math.sign(curr.y-prev.y);
   const dx2=Math.sign(next.x-curr.x),dy2=Math.sign(next.y-curr.y);
   if(dx1===dx2&&dy1===dy2)continue;
  }
  result.push(curr);
 }
 result.destination=route.destination;
 return result;
}
function courseGraph(){
 if(graph)return graph;
 const cells=navigationPoints(.8).filter(p=>!WATERS.some(w=>inWater(p,w,clearance)));
 const lookup=new Map(cells.map((p,i)=>[`${p.x},${p.y}`,i]));
 const nodes=cells.map(p=>({...p,edges:[]}));
 for(const node of nodes)for(let heading=0;heading<4;heading++){
  const [dx,dy]=directions[heading],next={x:node.x+dx,y:node.y+dy};
  const water=WATERS.find(w=>inWater(next,w,clearance));
  if(water&&((water.axis==='x'&&dy)||(water.axis!=='x'&&dx)))continue;
  for(let length=1;length<=20;length++){
   const p={x:node.x+dx*length,y:node.y+dy*length};
   if(solid(p,.8))break;
   if(WATERS.some(w=>w!==water&&inWater(p,w,clearance)))break;
   const target=lookup.get(`${p.x},${p.y}`);
   if(target!==undefined){node.edges.push({target,length,heading,water});break;}
   if(!water)break;
  }
 }
 return graph=nodes;
}

export function crossingWait(w,time,seconds,bypass,bypassAt){
 const state=waterState(w,time,bypass,bypassAt);
 if(!state.danger&&(state.safeFor===null||state.safeFor>=seconds+reserve))return 0;
 // Event-controlled return/outflow cannot promise another timed opening.
 const window=recurringSafeWindow(w);
 if(window===null)return Infinity;
 if(seconds+reserve>window)return Infinity;
 return WATER_TIMING.period-state.cycle;
}

export function planJoeRoute(from,to,time,{speed=2.1,bypass=false,bypassAt=-99,gate=false,smoothMode='default',avoidWaters=null}={}){
 if(![from.x,from.y,to.x,to.y,time,speed,bypassAt].every(Number.isFinite)||speed<=0)throw new RangeError('Joe route requires finite positions/times and a positive speed');
 const nodes=courseGraph();
 const nearest=p=>{let best=0,least=Infinity;nodes.forEach((n,i)=>{const d=distance(p,n);if(d<least){best=i;least=d;}});return best;};
 const start=nearest(from),goal=nearest(to),heading=((Math.round((from.yaw||0)/(Math.PI/2))%4)+4)%4;
 if(!search)prepareJoeNavigation();
 const {queue,cost,previous,edges,heuristic,gateBlocked,wallPenalty}=search;
 const centerBias=smoothMode!=='default';
 queue.clear();cost.fill(Infinity);previous.fill(-1);
 for(let i=0;i<nodes.length;i++)heuristic[i]=distance(nodes[i],nodes[goal]);
 const startKey=start*4+heading;cost[startKey]=time;queue.set(startKey,time);
 let end=startKey,best=distance(nodes[start],nodes[goal]);
 while(queue.length){
  const key=queue.pop(),index=Math.floor(key/4),node=nodes[index],d=heuristic[index];
  if(d<best){best=d;end=key;}if(index===goal){end=key;break;}
  for(const edge of node.edges){
   if(gate&&gateBlocked[edge.target])continue;
   if(centerBias&&edge.water&&avoidWaters&&(avoidWaters[edge.water.id]??-Infinity)>time)continue;
   const turn=Math.abs(wrap((edge.heading-key%4)*Math.PI/2))/2.4;
   const duration=edge.length/speed,arrival=cost[key]+turn;
   const crossSeconds=centerBias&&edge.water?(edge.length+.22)/speed:duration;
   const wait=edge.water?crossingWait(edge.water,arrival,crossSeconds,bypass,bypassAt):0;
   const marginCost=centerBias&&!edge.water&&edge.target!==goal?wallPenalty[edge.target]:0;
   const total=arrival+wait+duration+marginCost,nextKey=edge.target*4+edge.heading;
   if(total>=cost[nextKey])continue;
   cost[nextKey]=total;previous[nextKey]=key;edges[nextKey]=edge;queue.set(nextKey,total+heuristic[edge.target]/speed);
  }
 }
 const route=[];
 for(let key=end;key!==startKey;){if(previous[key]<0)break;const point=nodes[Math.floor(key/4)],edge=edges[key];route.push({x:point.x,y:point.y,...(edge.water?{crossing:edge.water.id}:{} )});key=previous[key];}
 route.reverse();route.destination={x:nodes[Math.floor(end/4)].x,y:nodes[Math.floor(end/4)].y};
 if(smoothMode==='grid')return collapseCollinear(route);
 return smoothJoeRoute(from,route,gate,smoothMode==='wide'?1.08:.8);
}
