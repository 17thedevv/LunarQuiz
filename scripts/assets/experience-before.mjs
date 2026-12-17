import {chromium}from'@playwright/test';
import {mkdir}from'node:fs/promises';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({reducedMotion:'reduce'});const out='docs/evidence/phase-0.6/before-after';await mkdir(out,{recursive:true});
try{for(const width of [390,1280]){await page.setViewportSize({width,height:1000});for(const [old,screen]of[['home','home'],['lobby','host-lobby'],['question','player-question'],['results','results']]){
 for(const [label,url]of[['before',`http://127.0.0.1:4176/tools/asset-gallery/index.html?composition=1&view=${old}`],['after',`http://127.0.0.1:4176/tools/asset-gallery/experience/index.html?screen=${screen}`]]){await page.goto(url);await page.evaluate(()=>document.fonts.ready);await page.locator('img').evaluateAll(images=>Promise.all(images.map(im=>im.complete?Promise.resolve():new Promise(resolve=>im.onload=resolve))));await page.screenshot({path:`${out}/${screen}-${width}-${label}.png`,fullPage:false});}
}}console.log('Captured eight matched-width before/after pairs; viewport 1000px high.');}finally{await browser.close();}
