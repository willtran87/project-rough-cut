// Runs the simulation-level Under the Green suites that exercise Joe's AI and
// reports pass/fail per suite (first error line on failure).
import {spawnSync} from 'node:child_process';
const suites=process.argv.slice(2).length?process.argv.slice(2):['verify-under-green.mjs','verify-under-green-navigation.mjs','verify-under-green-navigation-equivalence.mjs','verify-under-green-pursuit-motion.mjs','verify-under-green-obstacle-pursuit.mjs','verify-under-green-encounter-contract.mjs','verify-under-green-attack-reposition.mjs','verify-under-green-unseen.mjs','verify-under-green-clearance.mjs','verify-under-green-close-recovery.mjs','verify-under-green-approach-strike.mjs','verify-under-green-reactive-counterplay.mjs','verify-under-green-range-arrivals.mjs','verify-under-green-adaptive-pace.mjs','verify-under-green-checkpoint-memory.mjs','verify-under-green-rules.mjs','verify-under-green-approach-observation.mjs','verify-under-green-threat-observation.mjs','verify-under-green-sight.mjs','verify-under-green-pressure-envelopes.mjs','verify-under-green-recovery-control.mjs','verify-under-green-running-option.mjs','verify-under-green-walking-option.mjs','verify-under-green-range-sequence.mjs','verify-under-green-range-balance.mjs','verify-under-green-compact-range.mjs','verify-under-green-scythes.mjs','verify-under-green-strike-contact.mjs','verify-under-green-trimmer.mjs','verify-under-green-attack-acting.mjs'];
const results=[];
for(const s of suites){
 const t=Date.now(),r=spawnSync(process.execPath,['tools/'+s],{encoding:'utf8',maxBuffer:1<<28});
 const err=(r.stderr||'').split('\n').find(l=>/Error|assert|expected|actual/i.test(l))||(r.stderr||'').split('\n')[0]||'';
 results.push({suite:s,ok:r.status===0,seconds:Math.round((Date.now()-t)/100)/10,error:r.status===0?'':err.trim().slice(0,240)});
 console.log(JSON.stringify(results.at(-1)));
}
console.log(JSON.stringify({passed:results.filter(r=>r.ok).length,failed:results.filter(r=>!r.ok).map(r=>r.suite)}));
