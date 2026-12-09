const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const n of process.argv.slice(2)){await p.goto('file://'+__dirname+'/pdf/'+n+'.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:__dirname+'/pdf/'+n+'.pdf',format:'A4',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:'<span></span>',
footerTemplate:'<div style="width:100%;font-size:8px;color:#8e8e93;padding:0 16mm;display:flex;justify-content:space-between;font-family:Arial"><span>Pole</span><span class="pageNumber"></span></div>'});console.log(n);}
await b.close();})();
