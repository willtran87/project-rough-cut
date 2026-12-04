// Small coloured accents that set off the warm practicals: cold teal light
// lifting off each channel, and the signals' colour on the masonry around each
// crossing. They join the existing indexed practical-light arrays as extra
// sources with a short reach, cast no shadow, need no atlas tile and never
// flicker. Presentation only: nothing in the simulation reads them.
const SIGNAL_COLOURS=[0xff5236,0xffb23e,0x4fe89a],WATER_COLOUR=0x35c2b4;
export function createDrainAccents({waters,signalPoints=[],extra=[]}){
 const lamps=[],waterSlots=[],signalSlots=[];
 waters.forEach((w,index)=>{
  waterSlots.push(lamps.length);
  lamps.push({id:'water-glow-'+w.id,accent:true,role:'cold light off the channel',color:WATER_COLOUR,power:.3,x:w.x,y:w.y,height:-1.1,reach:5.6,water:index});
 });
 // One accent per crossing, midway between its bank signals: every source
 // lengthens the light loop of each shader it reaches, which is paid for in
 // shader compile time at load.
 const merged=waters.map((w,water)=>{const own=signalPoints.filter(p=>p.water===water),mean=k=>own.reduce((n,p)=>n+p[k],0)/own.length;return own.length?{water,x:mean('x'),y:mean('y'),height:mean('height')}:null;}).filter(Boolean);
 for(const point of merged){
  signalSlots.push({slot:lamps.length,water:point.water});
  lamps.push({id:'signal-'+waters[point.water].id+'-'+signalSlots.length,accent:true,role:'signal colour on nearby masonry',color:SIGNAL_COLOURS[0],power:.4,x:point.x,y:point.y,height:point.height,reach:4.4,water:point.water});
 }
 const fixed=lamps.length;for(const lamp of extra)lamps.push({accent:true,...lamp});
 let lighting=null,offset=0;
 return {
  lamps,
  bind(target,first){lighting=target;offset=first;},
  // states: this frame's waterState per channel, as already computed for the
  // signal bank. Colour follows the same lens that is lit.
  update(states){
   if(!lighting)return;
   for(let i=0;i<waterSlots.length;i++)lighting.setAccent(offset+waterSlots[i],WATER_COLOUR,.75+.6*states[i].level);
   for(let i=0;i<signalSlots.length;i++){const s=states[signalSlots[i].water];lighting.setAccent(offset+signalSlots[i].slot,SIGNAL_COLOURS[s.danger?0:s.phase==='warning'?1:2],1);}
  },
  stats:()=>({kind:'shadowless-short-reach-accents',water:waterSlots.length,signals:signalSlots.length,fixed:lamps.length-fixed,total:lamps.length})
 };
}
