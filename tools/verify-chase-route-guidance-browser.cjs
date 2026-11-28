const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const out='output/back-nine-experience/routes/ui';fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:2560,height:1600}}),errors=[];{const fx=require('./lib/campaign-fixture.cjs');await fx.unlockChapters(p);await fx.skipStories(p);}p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('rough-cut.back-nine-opening.v1','{"skip":true}');const f=WebGL2RenderingContext.prototype.bufferData;window.__buffers=0;WebGL2RenderingContext.prototype.bufferData=function(...a){__buffers++;return f.apply(this,a);};});
 const ready=()=>p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(render_game_to_text()).ready,null,{timeout:300000});
 await p.goto('http://127.0.0.1:4187/back-nine.html?test');await ready();assert.equal(await p.locator('#chase-route-hints').isChecked(),false);
 await p.locator('#chase-route-hints').evaluate(e=>{e.checked=true;e.dispatchEvent(new Event('change'));});await p.reload();await ready();assert.equal(await p.locator('#chase-route-hints').isChecked(),true);await p.click('#primary');await p.evaluate(()=>advanceTime(17));
 await p.evaluate(async()=>{const {createRun}=await import('./back-nine-sim.js'),{COURSE}=await import('./back-nine-course.js');const r=createRun();r.mode='driving';r.grace=999;r.impact.age=9;r.messageTime=0;Object.assign(r.cart,COURSE.decisions[0].entry);Object.assign(r.joe,{x:0,y:5});__backNine.run=r;await advanceTime(17);});
 let s=await p.evaluate(()=>JSON.parse(render_game_to_text()));assert.match(s.messages.banner,/Pump yard/);await p.screenshot({path:out+'/hint-2560.png'});
 const before=s.graphics,buffers=await p.evaluate(()=>__buffers),meters=[];
 /* dfbb6e5 removed the bell treadles (back-nine-decoys.js is now inert): the charge/release/ring/spent lamp steps are retired; the hint, pause, reduced-motion, viewport and resource checks remain */
 await p.keyboard.press('Escape');const frozen=await p.evaluate(()=>JSON.stringify(__backNine.run));await p.evaluate(()=>advanceTime(1000));assert.equal(await p.evaluate(()=>JSON.stringify(__backNine.run)),frozen);
 await p.locator('#chase-reduced').evaluate(e=>{e.checked=true;e.dispatchEvent(new Event('change'));});await p.keyboard.press('Escape');await p.evaluate(()=>advanceTime(17));
 for(const [width,height]of [[1280,720],[844,390]]){await p.setViewportSize({width,height});await p.evaluate(()=>advanceTime(17));await p.screenshot({path:out+'/ringing-'+width+'.png'});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
 await p.evaluate(()=>advanceTime(7500));s=await p.evaluate(()=>JSON.parse(render_game_to_text()));
 assert.equal(s.graphics.programs,before.programs);assert.equal(s.graphics.textures,before.textures);assert.equal(await p.evaluate(()=>__buffers),buffers);assert.deepEqual(errors,[]);
 fs.writeFileSync(out+'/browser.json',JSON.stringify({passed:true,meters,programs:s.graphics.programs,textures:s.graphics.textures,errors},null,2));console.log('Route UI passed: saved optional hints, pause, reduced motion, three viewports, no buffer uploads or new programs/textures.');
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
