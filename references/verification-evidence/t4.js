const {chromium,devices}=require('playwright');
(async()=>{
const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('http://localhost:8765/index.html#inicio');await p.waitForTimeout(2500);
await p.click('.u-go');await p.waitForTimeout(600);
await p.click('[data-exp="c-cubiculo"]');await p.waitForTimeout(200);
await p.click('#ux-c-cubiculo .u-tile[data-sel]');await p.waitForTimeout(300);
await p.screenshot({path:'shots/m6-sel.png'});
await p.click('#uSbGo');await p.waitForTimeout(300);await p.screenshot({path:'shots/m7-comp.png'});
console.log(errs.join('\n')||'no errors',await p.evaluate(()=>JSON.stringify(S.u.sel)));
await b.close();})();
