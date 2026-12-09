const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2});
await p.goto('file:///home/user/pole/docs/marca/manual-de-marca.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
await p.click('#bt-a').catch(()=>{});await p.waitForTimeout(800);
for(const id of ['h-logo','logos','grid-fig','cons-extra','donts','swatches','ratio','fixed','scale','grafs','icons','ph-splash','ph-home','ph-badge','voz']){
 const el=p.locator('#'+id);if(!(await el.count())){console.log('miss',id);continue}
 await el.scrollIntoViewIfNeeded();await p.waitForTimeout(200);await el.screenshot({path:id+'.png'});const bb=await el.boundingBox();console.log(id,Math.round(bb.width),Math.round(bb.height));}
await b.close();})();
