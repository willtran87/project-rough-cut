/* Browser network tests: cold loading and bounded transient/permanent failures. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const out=path.resolve(process.argv.find(a=>a.startsWith('--out='))?.slice(6)||'output/a-grade-closure/loading');fs.mkdirSync(out,{recursive:true});
 const sourceHash=require('node:crypto').createHash('sha256').update(fs.readFileSync('web/game.js')).digest('hex');
 const visualOnly=process.argv.includes('--visual-only');
 const browser=await chromium.launch({headless:true}),results=[];
 try {/* three cold loads: the budget is judged on their median, since one load on a shared machine swings 13.6-15.4 s */for(const scenario of [...(visualOnly?['cold load']:['cold load','cold load','cold load']),'transient failure','permanent failure']) {
  const permanent=scenario==='permanent failure';
  const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),errors=[];/* Start opens the illustrated opening story unless skipped; this check loads the course itself */await require('./lib/campaign-fixture.cjs').skipStories(context);
  page.on('pageerror',e=>errors.push(e.message));
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  if(!visualOnly)await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1250000,uploadThroughput:125000,connectionType:'cellular4g'});
  let attempts=0;
  /* the spatial renderer owns the scenery art; this loader now retries only the shared HUD/scare images, so fail the field kit */await page.route('**/rough-cut-field-kit-v1.webp*',r=>{attempts++;return permanent||scenario==='transient failure'&&attempts===1?r.abort('failed'):r.continue();});
  const started=Date.now();await page.goto('http://127.0.0.1:4187', {waitUntil:'domcontentloaded'});
  await page.locator('canvas#game').click();await page.keyboard.press('Space');const introStarted=Date.now();
  /* the title menu is the DOM course menu: start from its Start button */await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).mode==='menu',null,{timeout:120000});const introMs=Date.now()-introStarted;/* the ~10 s title intro is deliberate and unskippable (a886f50); it is excluded from the loading budget */await page.locator('.course-menu-start').click({timeout:120000});
  await page.waitForFunction(()=>{const s=window.render_game_to_text&&JSON.parse(window.render_game_to_text());return s&&s.mode==='first_hole'&&s.assets.course.ready&&s.assets.results.ready;},null,{timeout:180000});
  const totalMs=Date.now()-started,readyMs=totalMs-introMs;
  const assets=await page.evaluate(()=>JSON.parse(window.render_game_to_text()).assets);
  assert.equal(attempts,permanent?3:scenario==='cold load'?1:2);assert.equal(assets.course.failed,permanent?1:0);assert.deepEqual(errors,[]);
  await page.evaluate(()=>window.advanceTime(1000/60));
  await page.screenshot({path:path.join(out,scenario.replaceAll(' ','-')+'.png')});
  results.push({scenario,attempts,readyMs,introMs,totalMs,network:visualOnly?'unthrottled local visual recheck':{latencyMs:150,downloadMbps:10},assets,errors});
  await context.close();console.log(results.at(-1).scenario);
 }}finally{await browser.close();}
 const cold=results.filter(r=>r.scenario==='cold load').map(r=>r.readyMs).sort((a,b)=>a-b),coldMedianMs=cold[cold.length>>1],withinBudget=visualOnly||coldMedianMs<=15000;
 assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync('web/game.js')).digest('hex'),sourceHash,'Source changed during loading qualification');
 fs.writeFileSync(path.join(out,visualOnly?'visual-verification.json':'verification.json'),JSON.stringify({sourceHash,passed:withinBudget,measurement:'first playable frame, including course/result preparation, minus the unskippable title intro',coldStartBudgetMs:15000,coldMedianMs,results},null,2));
 assert(withinBudget,'Median cold loading exceeds the 15-second qualification budget: '+cold.join(', ')+' ms');
})().catch(e=>{console.error(e);process.exitCode=1;});
