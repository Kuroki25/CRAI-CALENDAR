const {chromium,devices}=require('playwright');
(async()=>{
const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('http://localhost:8765/index.html#inicio');await p.waitForTimeout(2500);
await p.screenshot({path:'shots/m1-home.png',fullPage:true});
await p.click('#qresB');await p.waitForTimeout(200);await p.screenshot({path:'shots/m2-menu.png'});
await p.click('.qres-i[data-cat="c-cubiculo"]');await p.waitForTimeout(600);
await p.screenshot({path:'shots/m3-res.png',fullPage:true});
await p.click('.u-go');await p.waitForTimeout(500);
const e=await p.$('[data-exp]');if(e)await e.click();const t=await p.$('.u-tile[data-sel]');if(t)await t.click();await p.waitForTimeout(300);
await p.screenshot({path:'shots/m4-sel.png'});
await p.click('.u-seg button[data-m="horario"]');await p.waitForTimeout(500);
await p.screenshot({path:'shots/m5-grid.png'});
console.log(errs.join('\n')||'no errors');
console.log(await p.evaluate(()=>document.documentElement.scrollWidth+' '+innerWidth));
await b.close();})();
