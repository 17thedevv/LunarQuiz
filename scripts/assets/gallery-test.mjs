import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir,readFile,writeFile,access } from 'node:fs/promises';
const base='http://127.0.0.1:4175';
let executablePath=process.env.CHROME_PATH;
if(!executablePath&&process.platform==='win32'){
  for(const p of ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']){try{await access(p);executablePath=p;break;}catch{}}
}
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{})});
const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
const page=await context.newPage();const errors=[],badResponses=[],outside=[];
page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)badResponses.push({url:r.url(),status:r.status()});});
page.on('request',r=>{if(!r.url().startsWith(base))outside.push(r.url());});
const output=process.argv.includes('--phase06')?'docs/evidence/phase-0.6/validation/legacy-gallery':'docs/evidence/phase-0.5';await mkdir(`${output}/compositions`,{recursive:true});
const scenes=['home','lobby','question','leaderboard','results'];const captures=[];
try{
  for(const [label,width,theme] of [['desktop',1440,'dark'],['mobile',390,'dark'],['light',1440,'light']]){
    await page.setViewportSize({width,height:1000});
    for(const scene of scenes){
      await page.goto(`${base}/tools/asset-gallery/index.html?composition=1&view=${scene}&theme=${theme}`);
      await page.waitForSelector('.composition-stage');await page.evaluate(()=>document.fonts.ready);
      await page.locator('.composition-stage img').evaluateAll(images=>Promise.all(images.map(im=>im.complete?Promise.resolve():new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;}))));
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Composition overflows horizontally');
      assert(await page.locator('.scene-nomi,.board-nomi').evaluateAll(images=>images.every(im=>Math.abs(im.getBoundingClientRect().width-im.getBoundingClientRect().height)<1)),'Character preview was stretched');
      assert(await page.getByText('Design preview · not live',{exact:true}).count());
      const file=`${output}/compositions/${scene}-${label}.png`;await page.locator('.composition-stage').screenshot({path:file});captures.push(file);
    }
  }
  await page.setViewportSize({width:1440,height:1000});await page.goto(base);await page.getByRole('heading',{name:'A little lunar. A lot of together.'}).waitFor();
  await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:`${output}/gallery-desktop.png`,fullPage:true});
  await page.locator('[data-group="avatars"]').click();assert.equal(await page.locator('.asset-card').count(),16);
  await page.locator('#search').fill('avatars.space-cat');assert.equal(await page.locator('.asset-card').count(),1);
  await page.locator('#search').fill('');await page.locator('#size').selectOption('32');assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--asset-size')),'32px');
  await page.locator('[data-group="brand"]').click();assert.equal(await page.locator('.asset-card').count(),11);
  await page.locator('#exports').check();assert.equal(await page.locator('.asset-card').count(),22);
  await page.locator('#theme-toggle').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  await page.locator('#surface-toggle').click();
  await page.locator('[data-group="audio"]').click();assert.equal(await page.locator('audio').count(),10);
  assert(await page.locator('audio').evaluateAll(els=>els.every(el=>el.muted&&el.paused&&el.currentTime===0)));
  await page.locator('#audio-mute').click();assert(await page.locator('audio').evaluateAll(els=>els.every(el=>!el.muted)));
  await page.locator('audio').first().evaluate(async el=>{await el.play();el.pause();});
  await page.locator('#audio-mute').click();assert(await page.locator('audio').evaluateAll(els=>els.every(el=>el.muted)));
  await page.locator('[data-group="gameplay"]').click();await page.emulateMedia({reducedMotion:'reduce'});
  await page.getByRole('button',{name:'Preview correct effect',exact:true}).click();
  assert.equal(await page.locator('#effect-correct').evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('[data-group="compositions"]').click();assert.equal(await page.locator('.composition-link').count(),5);
  await page.locator('[data-group="directions"]').click();assert.equal(await page.locator('.direction-grid img').count(),3);
  await page.setViewportSize({width:390,height:1000});await page.goto(base);await page.getByRole('heading',{name:'A little lunar. A lot of together.'}).waitFor();
  await page.screenshot({path:`${output}/gallery-mobile.png`,fullPage:true});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Gallery overflows on mobile');
  assert(await page.locator('.hero .mascot').evaluate(im=>Math.abs(im.getBoundingClientRect().width-im.getBoundingClientRect().height)<1),'Mobile hero mascot was stretched');
  assert.deepEqual(errors,[]);assert.deepEqual(badResponses,[]);assert.deepEqual(outside,[]);
  const report={status:'VERIFIED',date:new Date().toISOString().slice(0,10),browserVersion:browser.version(),viewportWidths:[390,1440],captures,checks:['five static scenes in dark desktop, dark mobile and light desktop','no horizontal overflow','no external network requests','no browser errors or failed resource responses','16 avatars and ID/path search','PNG export toggle','theme and surface toggles','32px control','10 muted, non-autoplay audio cues and browser playback decode','reduced-motion CSS disables effect','five composition links and three art direction boards'],errors,badResponses,outside};
  await writeFile(`${output}/gallery-test.json`,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
