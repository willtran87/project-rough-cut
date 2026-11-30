const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const software=process.argv.includes('--software');
const out=`output/final-cut/pump-craft/${software?'software':'hardware'}`;fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({headless:true,args:software?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--use-angle=d3d11','--ignore-gpu-blocklist']});try{
 const p=await browser.newPage({viewport:{width:2560,height:1600}});{const fx=require('./lib/campaign-fixture.cjs');await fx.unlockChapters(p);await fx.skipStories(p);}p.setDefaultTimeout(120000);const errors=[],views=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await p.goto('http://127.0.0.1:4187/final-cut.html?test',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__finalCut&&JSON.parse(render_game_to_text()).ready);
 const tick=ms=>p.evaluate(ms=>advanceTime(ms),ms),read=()=>p.evaluate(()=>JSON.parse(render_game_to_text()));
 const shot=async name=>{await tick(0);const s=await read();await p.screenshot({path:out+'/'+name+'.png'});views.push({name,render:[s.graphics.width,s.graphics.height],graphics:s.graphics,player:s.player,pump:s.pump,water:s.water});};
 const fixture=async v=>p.evaluate(async v=>{const {createRun}=await import('./final-cut-sim.js');const r=createRun({openingSeen:true});r.mode='playing';r.rig.phase='waiting';Object.assign(r.player,{x:v.x,y:v.y,yaw:Math.atan2((v.tx??8)-v.x,(v.ty??14)-v.y),pitch:v.pitch??.17});__finalCut.run=r;await advanceTime(0);},v);
 for(const v of [{name:'front',x:8,y:12.35},{name:'front-wide',x:8,y:11.5,pitch:.3},{name:'quarter',x:9.25,y:12.8,pitch:.24},{name:'rear',x:8.6,y:15.3,pitch:.28},{name:'shelter',x:13,y:12.8,tx:8.5,ty:14,pitch:.08},{name:'outlet',x:10,y:12.3,tx:9,ty:14,pitch:.7},{name:'flange',x:9.8,y:13.2,tx:8.9,ty:14,pitch:.6}]){await fixture(v);await shot(v.name);}
 await fixture({x:8,y:12.35});assert.equal((await read()).action?.id,'pump');
 await p.keyboard.press('Enter');await tick(17);assert.equal((await read()).pump,false);
 await p.keyboard.press('e');await tick(17);assert.equal((await read()).pump,true);await p.evaluate(()=>{Object.assign(__finalCut.run.basins.swale,{state:'filling',level:0,age:0});});await shot('opened');
 const samples=[];for(const [name,ms]of [['filling',2800],['charged',3400]]){await tick(ms);await shot(name);samples.push((await read()).graphics.pumpHardware);}
 let s=await read();assert.equal(s.water,1);assert.equal(s.checkpoint,0);assert.equal(s.won,false);assert.equal(s.graphics.irrigation.streams,36);
 {assert(samples[0].fill>0&&samples[0].fill<1);assert.equal(samples[1].fill,1);assert(samples[1].needle<samples[0].needle);assert.equal(samples[1].flanges,2);}
 await p.keyboard.press('Escape');await tick(0);const frozen=await p.screenshot(),paused=await read();await tick(1200);assert((await p.screenshot()).equals(frozen));assert.deepEqual((await read()).graphics.pumpHardware,paused.graphics.pumpHardware);
 await p.reload();await p.waitForFunction(()=>window.__finalCut&&JSON.parse(render_game_to_text()).ready);await tick(0);await p.click('#primary');await tick(0);s=await read();assert(s.pump&&s.water===0);assert.equal(s.graphics.pumpHardware.needle,views[0].graphics.pumpHardware.needle);await shot('restored');
 for(const [width,height]of [[1920,1080],[1280,720],[844,390],[390,844]]){await p.setViewportSize({width,height});await fixture({x:8,y:12.35});await shot('front-'+width);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
 // Traverse all directions before measuring allocations; off-screen materials
 // may only upload when first presented.
 for(let j=0;j<2;j++)for(let i=0;i<8;i++)await p.evaluate(async i=>{__finalCut.run.player.yaw=i*Math.PI/4;await advanceTime(0);},i);
 const memory=(await read()).graphics;for(let i=0;i<20;i++)await tick(33);s=await read();assert.equal(s.graphics.geometries,memory.geometries);assert.equal(s.graphics.textures,memory.textures);
 assert.deepEqual(errors,[]);fs.writeFileSync(out+'/report.json',JSON.stringify({passed:true,software,views,samples,resources:{geometries:memory.geometries,textures:memory.textures},checks:['Enter does not use; E opens bypass','six-second fill drives instrument; preparation does not win','pause pixels exact; real reload keeps the primed pump but not standing water (a501e79)','five viewport sizes; stable animated allocations'],errors},null,2));console.log(JSON.stringify({passed:true,software,views:views.length,resources:{geometries:memory.geometries,textures:memory.textures},errors}));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
