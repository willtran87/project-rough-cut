/* Focused loop regressions; controlled setups use test-only source interception. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const out=path.resolve(process.env.ROUGH_CUT_QA_OUT || 'output/core-loop-2026-09-11');fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:2560,height:1600}});
 const errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 const source=fs.readFileSync('web/game.js','utf8');
 await page.route('**/game.js*',r=>r.fulfill({contentType:'application/javascript',body:source.replace('  window.advanceTime = (milliseconds) => {','  window.__loopTest={state,resetFirstHole,NIGHT_ORDER_ACTIONS,SHED_EXIT,DRAIN_EXIT,courseAttentionPresentation,playerNextActionPresentation,focusedSurvivalPresentation,worldMarkerReachPresentation,practicalLessonPresentation};\n  window.advanceTime = (milliseconds) => {')}));
 const tick=n=>page.evaluate(n=>window.advanceTime(n*1000/60),n);
 const read=()=>page.evaluate(()=>{const s=JSON.parse(window.render_game_to_text());return {mode:s.mode,player:s.player,action:s.hole.readability.nextAction,filing:s.hole.escapeFiling,checks:s.hole.fieldChecks};});
 const press=async(key,n=1)=>{await page.keyboard.down(key);await tick(n);await page.keyboard.up(key);await tick(1);};
 const reset=async(route=null)=>{
  await page.evaluate(route=>{const t=window.__loopTest;t.resetFirstHole();t.state.mode='first_hole';t.state.manualTime=true;t.state.transitionAlpha=0;
   const h=t.state.hole;h.tutorialVisible=false;h.practiceDrill.active=false;h.controlHintTimer=0;h.zoneBannerTimer=0;/* skip the scripted course arrival, which holds the hole clock */h.engagement.experience.arrival.phase='skipped';
   h.joe.x=100;h.joe.y=50;h.joe.patrolPause=100;
   if(route){h.nightOrderActionsCompleted=t.NIGHT_ORDER_ACTIONS.map(a=>a.id);h.keyCollected=route==='shed';h.drainUnlocked=route==='drain';
    const p=route==='shed'?t.SHED_EXIT:t.DRAIN_EXIT;t.state.player.x=p.x;t.state.player.y=p.y-10;}
   else {t.state.player.x=86;t.state.player.y=148;h.joe.y=690;}
  },route);await tick(1);
  /* the hole clock waits for the 3D course (built while play is live; paced uploads, d40b846) */for(let i=0;i<480&&!(await page.evaluate(()=>RCScene3D.stats().ready));i++)await page.waitForTimeout(500);await tick(1);
 };
 const shots=async name=>{for(const [width,height] of [[2560,1600],[1280,720],[800,600],[844,390]]){await page.setViewportSize({width,height});await tick(1);await page.screenshot({path:path.join(out,`${name}-${width}.png`)});}await page.setViewportSize({width:2560,height:1600});};
 try{
  await require('./lib/campaign-fixture.cjs').skipStories(page);await page.goto('http://127.0.0.1:4187');await page.waitForFunction(()=>typeof window.advanceTime==='function');await page.locator('canvas#game').click();await page.keyboard.press('Space');
  await page.waitForFunction(()=>{const s=JSON.parse(window.render_game_to_text());return s.assets.course.ready && s.assets.course.failed===0&&s.assets.results.loaded===4;},null,{timeout:60000});await tick(180);
  /* the title menu is the DOM course menu; Start opens the course (the illustrated story is skipped above) */await page.locator('.course-menu-start').click();await tick(90);
   /* E is Use (Enter is never an action key, control-profiles.js); exit filing now takes 4.2/5.2 s plus a 1.2 s seal. e9f6118 removed the practice-chip invitation: the first action at the tee is the bell. b359221 made field checks timed tasks that E (Use) starts and that finish while the player stays */
   await reset();assert.match((await read()).action.text,/RING BELL/);await shots('station-ready');await press('e');
   let s=await read();for(let i=0;i<40&&s.checks.completed<1;i++){await tick(15);s=await read();}
   assert.equal(s.checks.completed,1);assert.equal(s.action.text,'REACH HEDGE TUNNEL');assert.equal(s.action.progress,'CHECK 1/3 COMPLETE');await shots('check-complete');
   await page.evaluate(()=>{const t=window.__loopTest;t.state.player.x=20;t.state.player.y=100;});await tick(1);
   assert.equal((await read()).action.text,'HOLD STILL IN COVER');await shots('cover-hold');await tick(450);
   const recovery=await page.evaluate(()=>{const h=window.__loopTest.state.hole;return {completed:h.fieldSignalBreakaway.lastOutcome?.completed,relief:h.tensionDirector.reliefSeconds,tracks:h.trailDiscoveryCooldown};});
   assert.equal(recovery.completed,true);assert(recovery.relief>0);assert(recovery.tracks>0);
   assert.match((await read()).action.progress,/CHECKS 1\/3/);assert.equal((await read()).action.completedNow,false);
   checks.push('E starts the timed bell; the filed check counts once; immediate cover/hold owns action; progress persists after completion feedback');
  for(const route of ['shed','drain']){
   await reset(route);await page.keyboard.down('ArrowUp');await tick(2);const origin=(await read()).player;
   await press('e');s=await read();assert.equal(s.filing.active,true);assert.equal(s.filing.approachInputConsumed,true);
   const filingUI=await page.evaluate(route=>{const t=window.__loopTest,h=t.state.hole;
    const calm=t.focusedSurvivalPresentation(),marker=t.worldMarkerReachPresentation(route==='shed'?'maintenance-shed':'drain-exit');
    const other=t.worldMarkerReachPresentation('audit-bell');const old={mode:h.joe.mode,sight:h.hasLineOfSight};h.joe.mode='chase';h.hasLineOfSight=true;
    const danger=t.focusedSurvivalPresentation();h.escapeFiling.active=false;h.escapeFiling.sealing=true;const sealed=t.focusedSurvivalPresentation(),sealedMarker=t.worldMarkerReachPresentation('drain-exit'),lesson=t.practicalLessonPresentation();h.escapeFiling.active=true;h.escapeFiling.sealing=false;h.joe.mode=old.mode;h.hasLineOfSight=old.sight;return {calm,marker,other,danger,sealed,sealedMarker,lesson};},route);
   assert.equal(filingUI.calm.filing,true);assert.equal(filingUI.calm.advice,'HOLD STILL UNTIL FILED');assert(!/MOVE QUIETLY|CROUCH/.test(filingUI.calm.cover));
   assert.equal(filingUI.marker.localText,'FILING // HOLD STILL');assert.equal(filingUI.other.localText,'FINISH EXIT FILING');assert.equal(filingUI.danger.advice,'MOVE TO CANCEL IF UNSAFE');assert.equal(filingUI.danger.navigation,'STAY STILL // NEW MOVEMENT CANCELS');assert.equal(filingUI.sealed.advice,'RELEASE AUTHORIZED');assert.equal(filingUI.sealed.navigation,'RELEASE AUTHORIZED');assert.equal(filingUI.sealedMarker.localText,'RELEASE AUTHORIZED');assert.equal(filingUI.lesson,null);
   await shots(`${route}-filing`);for(let i=0;i<40&&(await read()).mode!=='victory';i++)await tick(15);s=await read();assert.equal(s.mode,'victory');assert.equal(s.player.x,origin.x);assert.equal(s.player.progress,origin.progress);
   await page.keyboard.up('ArrowUp');await tick(1);
   await reset(route);await page.keyboard.down('ArrowUp');await tick(1);await press('e');await page.keyboard.up('ArrowUp');await tick(1);await press('ArrowUp');
   assert.equal((await read()).filing.active,false);
   await reset(route);await page.keyboard.down('ArrowUp');await tick(1);await press('e');await page.keyboard.up('ArrowUp');await page.keyboard.down('ArrowDown');await tick(1);
   assert.equal((await read()).filing.active,false);await page.keyboard.up('ArrowDown');await tick(1);
   checks.push(`${route}: held approach input is consumed without movement; release and new input or direction change cancels`);
  }
  checks.push('Both exits give consistent filing/cancel guidance and retire action prompts after authorization, including during chase');
  await reset('shed');
  await page.evaluate(()=>{window.loopPad={connected:true,id:'QA',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.loopPad]});});await tick(2);
  /* gamepad-session.js arms a newly seen pad only from neutral: connect neutral, then hold the stick and press A */await tick(1);await page.evaluate(()=>{window.loopPad.axes[1]=-1;});await tick(1);await page.evaluate(()=>{window.loopPad.buttons[0]={pressed:true,value:1};});await tick(1);assert.equal((await read()).filing.active,true);
  await page.evaluate(()=>{window.loopPad.buttons[0]={pressed:false,value:0};});for(let i=0;i<40&&(await read()).mode!=='victory';i++)await tick(15);assert.equal((await read()).mode,'victory');
  await page.evaluate(()=>{window.loopPad.connected=false;});await tick(1);checks.push('Synthetic controller movement plus A also completes filing');
  await reset('drain');await page.setViewportSize({width:844,height:390});await tick(1);
  const touchPoint=async(x,y)=>page.evaluate(({x,y})=>{const r=document.querySelector('canvas').getBoundingClientRect();return {clientX:r.x+x/1280*r.width,clientY:r.y+y/720*r.height};},{x,y});
  const pad=await touchPoint(116,544),use=await touchPoint(1008,568);
  await page.dispatchEvent('canvas#game','pointerdown',{pointerType:'touch',pointerId:10,button:0,...pad});await tick(2);
  await page.dispatchEvent('canvas#game','pointerdown',{pointerType:'touch',pointerId:11,button:0,...use});await tick(1);
  await page.dispatchEvent('canvas#game','pointerup',{pointerType:'touch',pointerId:11,button:0,...use});
  assert.equal((await read()).filing.active,true);await shots('touch-filing');for(let i=0;i<40&&(await read()).mode!=='victory';i++)await tick(15);assert.equal((await read()).mode,'victory');
  await page.dispatchEvent('canvas#game','pointerup',{pointerType:'touch',pointerId:10,button:0,...pad});await tick(1);
  checks.push('Synthetic touch pad held while tapping Use completes filing; the readable panel clears the touch controls');
  await reset();
  const threat=await page.evaluate(()=>{const t=window.__loopTest,h=t.state.hole;h.joe.mode='chase';h.hasLineOfSight=true;return t.courseAttentionPresentation(h.environment,1).text;});assert.equal(threat,'JOE SEES YOU');
  checks.push('Chase attention explicitly explains visible detection');
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify({sourceHash:require('node:crypto').createHash('sha256').update(source).digest('hex'),passed:true,checks,errors},null,2));console.log(JSON.stringify({sourceHash:require('node:crypto').createHash('sha256').update(source).digest('hex'),passed:true,checks,errors},null,2));
 }catch(e){await page.screenshot({path:path.join(out,'failure.png')});fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify(await read(),null,2));throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
