import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const skillDir = process.env.CODEX_WEB_GAME_SKILL_DIR;
if (!skillDir) {
  throw new Error(
    'CODEX_WEB_GAME_SKILL_DIR must be set to the local develop-web-game skill directory before running verify-idle-screen-client.mjs.',
  );
}
const clientPath = path.join(skillDir, 'scripts', 'web_game_playwright_client.js');
const playwrightUrl = pathToFileURL(path.join(skillDir, 'node_modules', 'playwright', 'index.mjs')).href;
let source = fs.readFileSync(clientPath, 'utf8');
source = source.replace('from "playwright"', `from ${JSON.stringify(playwrightUrl)}`);
source = source.replace('"--use-angle=swiftshader"', '"--use-angle=d3d11", "--ignore-gpu-blocklist"');
source = source.replace('const page = await browser.newPage();', 'const page = await browser.newPage({viewport:{width:2560,height:1600}});');
source = source.replace('  await page.goto(args.url, { waitUntil: "domcontentloaded" });', `
  await page.addInitScript(()=>{for(const key of ['rough-cut.back-nine-opening.v1','rough-cut.under-green-opening.v1'])localStorage.setItem(key,JSON.stringify({skip:true}));localStorage.setItem('rough-cut.final-cut-story.v1',JSON.stringify({skipIntro:true}));});
  await page.goto(args.url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(render_game_to_text()).ready,null,{timeout:180000});`);
source = source.replace('    await captureScreenshot(page, canvas, shotPath);', `    await captureScreenshot(page, canvas, shotPath);
    await page.screenshot({path:path.join(args.screenshotDir,'page-'+i+'.png')});`);
await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
