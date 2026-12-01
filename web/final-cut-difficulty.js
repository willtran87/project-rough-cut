// Difficulty for the final round: explicit multipliers on four tuning values.
// Standard is every factor at exactly 1, so a standard run (and every stored
// replay) computes the same numbers it did before this file existed. A run
// only carries a `difficulty` field when it is not standard.
//
// warning: seconds of reed-shake before an ambush charge commits.
// announce: seconds the wings take to align before an ordinary cutting pass.
// hold: how long a full hollow (and the swale) keeps its water.
// charge: how fast an ambush charge travels.
export const SHIFT_MODES=Object.freeze({
 standard:Object.freeze({id:'standard',name:'Standard shift',hold:1,warning:1,charge:1,description:'The championship night as scheduled.'}),
 dew:Object.freeze({id:'dew',name:'Heavy dew',hold:1.3,warning:1.15,charge:1,description:'Damp night turf gives longer approach warnings, but stops golf-ball roll.'}),
 blackout:Object.freeze({id:'blackout',name:'Total blackout',hold:1.1,warning:1.08,charge:1,description:'All stadium floodlight banks are dead. Navigate by moon, beacons and Joe’s beams.'}),
 sprint:Object.freeze({id:'sprint',name:'Audit sprint',hold:.88,warning:.92,charge:1.12,description:'Pump starts primed on entry and Joe drives with late-round urgency from pass one.'}),
});
export const shiftModeOf=value=>Object.hasOwn(SHIFT_MODES,value)?value:'standard';
export const DIFFICULTY=Object.freeze({
 standard:Object.freeze({warning:1,announce:1,hold:1,charge:1}),
 relaxed:Object.freeze({warning:1.35,announce:1.25,hold:1.45,charge:.92}),
 hard:Object.freeze({warning:.86,announce:.8,hold:.8,charge:1.08}),
});
export const difficultyOf=value=>Object.hasOwn(DIFFICULTY,value)?value:'standard';
export function tuning(r){
 const base=DIFFICULTY[r?.difficulty]||DIFFICULTY.standard,shift=SHIFT_MODES[r?.shiftMode]||SHIFT_MODES.standard;
 if(shift===SHIFT_MODES.standard)return base;
 return {warning:base.warning*shift.warning,announce:base.announce,hold:base.hold*shift.hold,charge:base.charge*shift.charge};
}
// Sets or clears the field on a live run. Returns true when it changed.
export function applyDifficulty(r,value){
 const next=difficultyOf(value),before=r.difficulty||'standard';
 if(next==='standard')delete r.difficulty;else r.difficulty=next;
 return next!==before;
}
export function applyShiftMode(r,value){
 const next=shiftModeOf(value),before=r.shiftMode||'standard';
 if(next==='standard')delete r.shiftMode;else r.shiftMode=next;
 if(next==='sprint'&&!r.pump&&r.checkpoint===0){r.pump=true;}
 return next!==before;
}
