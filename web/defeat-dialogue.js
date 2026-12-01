// Complete authored lines, not interchangeable sentence fragments. Both
// Chapter retries/reloads share history and cannot immediately repeat a quote.
export const DEFEAT_LINES={
 general:[
  ['The lawn has requested a retrospective.','It would like to know why you stopped moving.'],
  ['Your sprint has reached the final green.','Please remain beneath the grass.'],
  ['I asked for a minimum viable escape.','You delivered a very small divot.'],
  ['The scorecard says you are still playing.','The roots insist on another hole.'],
  ['There is no vacancy on the roadmap.','I have made room in the rough.'],
  ['The product owner wanted a delivery date.','I booked you into the next cut.'],
  ['Stand-up is cancelled.','The lawn prefers everyone horizontal.'],
  ['You may appeal to the stakeholders.','They are the things moving under the green.']
 ],
 objectives:[
  ['You finished a task. How inconvenient.','I have added one dependency: me.'],
  ['Your checklist is immaculate.','The beneficiary is still the lawn.'],
  ['I saw your progress on the dashboard.','So did everything beneath it.'],
  ['Completed tasks do not confer immunity.','Read the roots in the small print.'],
  ['A useful increment. Thank you.','The fairway will retain your contribution.'],
  ['You made the numbers turn green.','Now join them.']
 ],
 near_exit:[
  ['You could see the exit.','I classified that as a preview feature.'],
  ['One step from release.','The lawn requested a last-minute change.'],
  ['You reached the edge of the release.','I moved the goalposts into the rough.'],
  ['You reached the final green.','I never concede the last putt.'],
  ['I heard you planning the next sprint.','We have not finished this one.'],
  ['So close to the clubhouse.','The roots reached the threshold first.']
 ],
 shortcut:[
  ['That gap was a feature, not a defect.','I wanted to see which way you would run.'],
  ['You found an unplanned route.','I grew a dependency across it.'],
  ['A clever shortcut through the backlog.','The lawn has reopened every ticket.'],
  ['You saved several seconds.','I have invested them in the next cut.'],
  ['The hedge filed a complaint about your shortcut.','I have personally resolved it.'],
  ['You took a mulligan in production.','The scorekeeper lives under the turf.']
 ],
 damage:[
  ['Your cart left a trail of deliverables.','The rough has claimed them all.'],
  ['Another body panel for the backlog.','We can trim that in the next sprint.'],
  ['Every dent was customer feedback.','I see you finally stopped objecting.'],
  ['The vehicle passed our impact review.','It failed to remain a vehicle.'],
  ['I found your release notes in the wheel well.','They were mostly screaming.'],
  ['The scorecard predicted a rough finish.','I always play through.']
 ],
 foot:[
  ['You abandoned the delivery vehicle.','The backlog learned to follow footprints.'],
  ['A sprint on foot. Very agile.','The mower remains on schedule.'],
  ['Your sprint review has arrived.','The mower has some cutting feedback.'],
  ['The grass recorded every step.','I approved the final entry.'],
  ['You ran out of wheels before running out of scope.','That is a planning problem.'],
  ['The cart was only the first deliverable.','The lawn has accepted the rest.']
 ]
};

export const CHAPTER_DEFEAT_LINES={
 'under-green':[
  ['You went beneath the green to avoid the cut.','I brought the scope down with me.'],
  ['The roots asked for a product owner.','I am very hands-on.'],
  ['Your escape had one outstanding dependency.','The scythe has resolved it.'],
  ['You found the drainage backlog.','Everything ends up down here eventually.'],
  ['Keep your head down through the swing.','A little late for that advice now.'],
  ['I reviewed your route through the roots.','We are cutting that branch.'],
  ['This is the maintenance window.','You were standing in it.'],
  ['There is no free drop below the green.','Play it where it lies.'],
  ['You wanted less machinery in the process.','I listened.'],
  ['The sluice can hold back water.','It cannot hold back the next review.'],
  ['The roots have accepted your contribution.','No further revisions are required.'],
  ['I promised a leaner cutting process.','One blade. No meetings.']
 ],
 'final-cut':[
  ['The final review is complete.','You did not meet the cut.'],
  ['Look at those championship stripes.','You finally fit the pattern.'],
  ['Your release had one remaining blocker.','I drove straight over it.'],
  ['We are trimming scope for the final delivery.','Hold still.'],
  ['The crowd wanted a clean finish.','The reels have obliged.'],
  ['You made it to the eighteenth.','I still own the green.'],
  ['That was your last mulligan.','I keep a very strict scorecard.'],
  ['I brought the roadmap to the final green.','It runs directly through you.'],
  ['The acceptance criteria were simple.','A perfectly level finish.'],
  ['You almost shipped.','The cutting bank found one more defect.'],
  ['The fairway needs a final pass.','You are on the agenda.'],
  ['We have reached the end of the backlog.','Time to mulch the evidence.']
 ]
};
// Dedicated 12-line Under the Green contextual taunt pool (dry Product Owner
// calm + drainage/roots/scythe/keeper-sluice dark humor). Kept separate from
// DEFEAT_LINES (38 Back Nine entries) and CHAPTER_DEFEAT_LINES (voiced corpus).
export const UNDER_GREEN_TAUNTS=[
 {id:'ug-0',context:'water',lines:['You found the drainage backlog.','Everything ends up down here eventually.']},
 {id:'ug-1',context:'water',lines:['Sub-surface drainage was out of scope for your role.','Please remain in the runoff channel.']},
 {id:'ug-2',context:'water',lines:['The surge window was clearly documented.','You failed the hydration review.']},
 {id:'ug-3',context:'cornered',lines:['Root cause identified.','Let’s close the ticket down here.']},
 {id:'ug-4',context:'cornered',lines:['I reviewed your route through the roots.','We are cutting that branch.']},
 {id:'ug-5',context:'cornered',lines:['I promised a leaner cutting process.','One blade. No meetings.']},
 {id:'ug-6',context:'sluice',lines:['The sluice can hold back water.','It cannot hold back the next review.']},
 {id:'ug-7',context:'sluice',lines:['Your escape had one outstanding dependency.','The scythe has resolved it.']},
 {id:'ug-8',context:'sluice',lines:['So close to the keeper’s sluice.','I rejected your pull request at the grate.']},
 {id:'ug-9',context:'general',lines:['The roots asked for a product owner.','I am very hands-on.']},
 {id:'ug-10',context:'general',lines:['There is no free drop below the green.','Play it where it lies.']},
 {id:'ug-11',context:'general',lines:['Aeration happens from below this season.','Thank you for volunteering your sprint.']},
];
export const underGreen=UNDER_GREEN_TAUNTS;
export function underGreenContext(evidence={}){
 if(evidence.nearSluice||evidence.sluice||evidence.nearExit)return 'sluice';
 if(evidence.waterHit||evidence.water)return 'water';
 if(evidence.cornered)return 'cornered';
 return 'general';
}
// Contextual mapping over the 12 voiced Final Cut lines (cutting-bank shear,
// near-road / armed-swale heartbreak, and general championship fairway review).
export const FINAL_CUT_TAUNTS=[
 {id:'fc-0',context:'near-road',lines:CHAPTER_DEFEAT_LINES['final-cut'][0]},
 {id:'fc-1',context:'general',lines:CHAPTER_DEFEAT_LINES['final-cut'][1]},
 {id:'fc-2',context:'cutting-bank',lines:CHAPTER_DEFEAT_LINES['final-cut'][2]},
 {id:'fc-3',context:'cutting-bank',lines:CHAPTER_DEFEAT_LINES['final-cut'][3]},
 {id:'fc-4',context:'general',lines:CHAPTER_DEFEAT_LINES['final-cut'][4]},
 {id:'fc-5',context:'near-road',lines:CHAPTER_DEFEAT_LINES['final-cut'][5]},
 {id:'fc-6',context:'near-road',lines:CHAPTER_DEFEAT_LINES['final-cut'][6]},
 {id:'fc-7',context:'general',lines:CHAPTER_DEFEAT_LINES['final-cut'][7]},
 {id:'fc-8',context:'cutting-bank',lines:CHAPTER_DEFEAT_LINES['final-cut'][8]},
 {id:'fc-9',context:'near-road',lines:CHAPTER_DEFEAT_LINES['final-cut'][9]},
 {id:'fc-10',context:'general',lines:CHAPTER_DEFEAT_LINES['final-cut'][10]},
 {id:'fc-11',context:'cutting-bank',lines:CHAPTER_DEFEAT_LINES['final-cut'][11]},
];
export function finalCutContext(evidence={}){
 if(evidence.nearRoad||evidence.swaleArmed||evidence.nearExit)return 'near-road';
 if(evidence.cuttingBank||evidence.kind==='cutting-bank')return 'cutting-bank';
 return 'general';
}
export function defeatContext(evidence={}){
 return evidence.nearExit?'near_exit':evidence.onFoot?'foot':evidence.shortcut?'shortcut':evidence.damage?'damage':evidence.objectives?'objectives':'general';
}
const KEY='rough-cut.defeat-dialogue.v1';
export function createDefeatPicker({storage,random=Math.random,chapter='back-nine'}={}){
 const isUnderGreen=chapter==='under-green'||chapter==='underGreen';
 const isFinalCut=chapter==='final-cut'||chapter==='finalCut';
 const normalizedChapter=isUnderGreen?'under-green':isFinalCut?'final-cut':chapter;
 const storageKey=normalizedChapter==='back-nine'?KEY:KEY+'.'+normalizedChapter;
 let history={};try{storage??=globalThis.localStorage;history=JSON.parse(storage?.getItem(storageKey)||'{}')||{};}catch{}
 if(typeof history!=='object'||Array.isArray(history))history={};
 const bags=history.bags&&typeof history.bags==='object'&&!Array.isArray(history.bags)?history.bags:{};
 const selected=new WeakMap();
 return (run,evidence={})=>{
  if(selected.has(run))return selected.get(run);
  if(isUnderGreen||isFinalCut){
   const key=normalizedChapter,pool=isUnderGreen?UNDER_GREEN_TAUNTS:FINAL_CUT_TAUNTS,ids=pool.map(x=>x.id),wanted=isUnderGreen?underGreenContext(evidence):finalCutContext(evidence);
   const valid=Array.isArray(bags[key])&&bags[key].every(id=>ids.includes(id))&&new Set(bags[key]).size===bags[key].length;
   let bag=valid?bags[key].slice():[];
   if(!bag.length||bag.length===1&&bag[0]===history.last){
    bag=ids.slice();
    for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}
   }
   if(bag.at(-1)===history.last&&bag.length>1){const i=bag.findIndex(id=>id!==history.last);if(i>=0)[bag[i],bag[bag.length-1]]=[bag.at(-1),bag[i]];}
   // Prefer an unseen line in the current shuffle bag matching the defeat context.
   let pickIdx=-1;
   for(let i=bag.length-1;i>=0;i--){
    const candidate=pool.find(x=>x.id===bag[i]);
    if(candidate?.context===wanted&&(bag[i]!==history.last||bag.length===1)){pickIdx=i;break;}
   }
   const id=pickIdx>=0?bag.splice(pickIdx,1)[0]:bag.pop();
   const item=pool.find(x=>x.id===id)||pool[0],index=ids.indexOf(item.id);
   const result={id:'defeat-'+item.id,lines:item.lines.slice(),tone:['CERTAIN','CRITICAL','DELIGHTED','COACHING','CALM','FINAL'][index%6],expression:index%6,context:wanted,matchedContext:item.context};
   history={bags:{...bags,[key]:bag},last:item.id};Object.assign(bags,history.bags);selected.set(run,result);
   try{storage?.setItem(storageKey,JSON.stringify(history));}catch{}
   return result;
  }
  const chapterPool=CHAPTER_DEFEAT_LINES[normalizedChapter],key=chapterPool?normalizedChapter:defeatContext(evidence),pool=chapterPool?chapterPool.map((lines,i)=>({id:key+'-'+i,lines})):[...DEFEAT_LINES[key].map((lines,i)=>({id:key+'-'+i,lines})),...(key==='general'?[]:DEFEAT_LINES.general.map((lines,i)=>({id:'general-'+i,lines})))];
  const ids=pool.map(x=>x.id),valid=Array.isArray(bags[key])&&bags[key].every(id=>ids.includes(id))&&new Set(bags[key]).size===bags[key].length;
  let bag=valid?bags[key].slice():[];
  if(!bag.length||bag.length===1&&bag[0]===history.last){bag=ids.slice();for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}}
  if(bag.at(-1)===history.last){const i=bag.findIndex(id=>id!==history.last);[bag[i],bag[bag.length-1]]=[bag.at(-1),bag[i]];}
  const id=bag.pop(),item=pool.find(x=>x.id===id),index=ids.indexOf(id);
  const result={id:'defeat-'+id,lines:item.lines.slice(),tone:['CERTAIN','CRITICAL','DELIGHTED','COACHING','CALM','FINAL'][index%6],expression:index%6,context:key};
  history={bags:{...bags,[key]:bag},last:id};Object.assign(bags,history.bags);selected.set(run,result);
  try{storage?.setItem(storageKey,JSON.stringify(history));}catch{}
  return result;
 };
}
