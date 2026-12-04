import {HEADGATE,LEVER,SLUICE,distance,district,keeperInside} from './under-green-course.js';
import {STATION_WORK_BEATS} from './under-green-interactions.js';

function activeStationId(run){
 if(run.finished)return null;
 if(run.headgate&&run.bypass)return 'gate';
 const area=district(run.player);
 if(run.work?.id==='bypass')return 'bypass';
 if(run.work?.id==='headgate')return 'headgate';
 if(!run.bypass&&area==='THE PUMP HOUSE')return 'bypass';
 if(!run.headgate&&area==='THE NORTH HEADWORKS')return 'headgate';
 if(!run.bypass&&(run.stationBeats?.bypass||0)>0&&!(area==='THE NORTH HEADWORKS'&&!run.headgate))return 'bypass';
 if(!run.headgate)return 'headgate';
 return 'bypass';
}

// Concise actionable headline in the top-left HUD card, order-aware across Headworks & Pump House.
export function hudObjective(run){
 if(run.finished)return 'Listen to the course above';
 if(run.closing)return 'Stay inside until the barrier seals';
 if(run.headgate&&run.bypass)return keeperInside(run.player)?'Keep Joe outside; seal the sluice':'Reach the keeper’s sluice';
 const next=activeStationId(run),area=district(run.player);
 if(next==='bypass')return area==='THE PUMP HOUSE'?'Open the red bypass lever':'Reach the pump house';
 return area==='THE NORTH HEADWORKS'?'Open the headgate valve':'Reach the north headworks';
}

// Live Level-1-style objective checklist, saved-beat counter, and target distance readout.
export function hudObjectiveProgress(run){
 const done=(run.headgate?1:0)+(run.bypass?1:0)+(run.finished?1:0);
 const hb=run.stationBeats?.headgate||0,bb=run.stationBeats?.bypass||0;
 const s1=run.headgate?'Headgate ✓':hb>0?`Headgate ${hb}/${STATION_WORK_BEATS}`:'Headgate ○';
 const s2=run.bypass?'Bypass ✓':bb>0?`Bypass ${bb}/${STATION_WORK_BEATS}`:'Bypass ○';
 const s3=run.finished?'Sluice ✓':run.closing?`Sluice ${Math.round((run.gate||0)*100)}%`:(run.headgate&&run.bypass)?'Sluice ready':'Sluice ○';
 if(run.finished||run.closing)return `${done}/3 · ${s1} · ${s2} · ${s3}`;
 const next=activeStationId(run);
 const target=next==='gate'?SLUICE:next==='bypass'?LEVER:HEADGATE;
 const m=Math.max(1,Math.round(distance(run.player,target)));
 return `${done}/3 · ${s1} · ${s2} · ${s3} · ${m}m`;
}

const JOE_PHASE_LABEL={
 walk:'stalking',
 turn:'turning',
 search:'searching',
 'water-wait':'waiting at surge',
 'water-recovery':'pushed by surge',
 guard:'guarding gap',
 windup:'raising scythe',
 sweep:'striking',
 recover:'recovering',
 enter:'breaching door',
 blocked:'sealed out'
};

export function pauseObjectiveTelemetry(run){
 const done=(run.headgate?1:0)+(run.bypass?1:0)+(run.finished?1:0);
 const hb=run.stationBeats?.headgate||0,bb=run.stationBeats?.bypass||0;
 const s1=run.headgate?'Headgate ✓':hb>0?`Headgate (${hb}/${STATION_WORK_BEATS} saved)`:'Headgate pending';
 const s2=run.bypass?'Bypass ✓':bb>0?`Bypass (${bb}/${STATION_WORK_BEATS} saved)`:'Bypass pending';
 const s3=run.finished?'Sluice sealed ✓':run.closing?`Sluice ${Math.round((run.gate||0)*100)}%`:(run.headgate&&run.bypass)?'Sluice unlocked':'Sluice locked';
 const rec=run.evidence?' · Record kept ✓':'';
 const area=district(run.player)||'SUB-SURFACE VAULTS';
 const j=run.joe;
 const threat=!j||j.phase==='absent'
  ?`${area} · Pursuit not yet triggered`
  :`Joe ${JOE_PHASE_LABEL[j.phase]||'stalking'} · ${Math.max(1,Math.round(distance(j,run.player)))}m · ${j.seen?'Open sightline':'Sightline blocked'}`;
 return {
  activeStep:activeStationId(run),
  doneCount:done,
  status:`${done}/3 objectives · ${s1} · ${s2} · ${s3}${rec}`,
  threat
 };
}
