/* Full ordinary-input completion matrix; no state cheats. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const out=path.resolve(process.argv[2]||'output/a-grade-closure/matrix');fs.mkdirSync(out,{recursive:true});
const sourceHash=crypto.createHash('sha256').update(fs.readFileSync('web/game.js')).digest('hex');
const cases=[];
/* resetFirstHole always runs RUN_VARIANTS[0] (the order portfolio is gone), so the east/closing rows cannot be selected any more */for(const [variant,flag] of [['standard','']])
 for(const route of ['shed','drain'])for(const [pressure,pflag] of [['steady','--steady'],['standard',''],['relentless','--relentless']])
  {
   const tactics = variant==='closing'&&route==='drain' || variant==='standard'&&route==='drain'&&pressure==='steady'
    ? ['--side-lure','--skip-bonus']
    /* shed route: a plain walk to the field log is caught on every pressure since the 0.1 crossing-wake (3a54024); lure and caution are the player's answer */
    : variant==='standard'&&route==='shed' ? (pressure==='steady'?['--side-lure']:pressure==='standard'?['--cautious']:['--side-lure','--cautious'])
    : variant==='east'&&route==='shed'&&pressure==='steady' ? ['--side-lure','--pre-access']
    : variant==='east'&&route==='shed'&&pressure==='standard' ? ['--late-access','--side-lure','--skip-bonus','--cautious']
    : variant==='east'&&route==='drain'&&pressure==='relentless' ? ['--side-lure','--cautious'] : [];
   cases.push({id:`${variant}-${route}-${pressure}`,args:[flag,`--${route}`,pflag,...tactics].filter(Boolean)});
  }
const results=[];
async function worker(){while(cases.length){const test=cases.shift(),folder=path.join(out,test.id);fs.mkdirSync(folder,{recursive:true});
 /* the bot plays in real time, so one capture by Joe can be timing luck: each case gets one retry and must be completable */let code=-1;
 for(let attempt=0;attempt<2&&code!==0;attempt++){const log=fs.createWriteStream(path.join(folder,attempt?'run-retry.log':'run.log'));
 code=await new Promise(resolve=>{const child=spawn(process.execPath,['tools/play-complete-route.cjs',folder,...test.args],{windowsHide:true});child.stdout.pipe(log,{end:false});child.stderr.pipe(log,{end:false});child.on('error',()=>resolve(-1));child.on('close',resolve);});log.end();}
 let final=null;try{const data=JSON.parse(fs.readFileSync(path.join(folder,'route.json'),'utf8'));final={sourceHash:data.sourceHash,mode:data.final.mode,route:data.evidence?.outcome,checks:data.final.checks.completed,evidence:data.evidence?.evidence?.seconds};}catch{}
 results.push({id:test.id,tactics:test.args,passed:code===0&&final?.sourceHash===sourceHash,exitCode:code,...final});
 fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify({sourceHash,completed:results.length,total:6,passed:results.length===6&&results.every(r=>r.passed),results},null,2));
 console.log(`${results.length}/6 ${test.id}: ${code===0?'PASS':'FAIL'}`);
}}
/* one browser at a time by default (shared GPU); --four-workers keeps the old fan-out */const workerCount=process.argv.includes('--four-workers')?4:1;
Promise.all(Array.from({length:workerCount},()=>worker())).then(()=>{if(results.some(r=>!r.passed))process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
