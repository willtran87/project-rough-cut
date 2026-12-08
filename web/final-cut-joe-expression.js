// Expressions are derived from the authoritative encounter clock. Restoring,
// pausing, scrubbing and reduced motion therefore keep the same facial pose.
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const pose=(from,to=from,blend=1)=>({from,to,blend});
export function joeExpression(r){
 if(r.failure)return pose('scrutiny');
 if(r.won){
  const e=r.ending,age=e.age;
  if(age<.7)return pose('attack','panic',smooth(.12,.7,age));
  if(age<6)return pose('panic');
  if(e.joe?.phase==='down'){
   const d=e.downAge||0;
   if(d<1.55)return pose('frustrated','panic',smooth(0,.28,d));
   return pose('panic','attack',smooth(1.55,3.9,d));
  }
  if((e.hits||0)>0){
   const since=r.time-(e.hitAt??-99);
   if(since>=0&&since<.85)return pose('attack','panic',1-smooth(.35,.85,since));
   if(since>=.85&&since<1.65)return pose('panic','attack',smooth(.85,1.55,since));
   return pose('frustrated','attack',.65);
  }
  return pose('panic','frustrated',smooth(6,7,age));
 }
 const j=r.rig;
 if(j.phase==='announce')return pose('search','attack',smooth(0,.28,j.age));
 if(j.phase==='pass')return pose('attack');
 if(j.phase==='disengage'&&(j.attack||j.evidence==='observed player'))return pose('attack','frustrated',smooth(0,.18,j.age));
 return pose('search');
}
