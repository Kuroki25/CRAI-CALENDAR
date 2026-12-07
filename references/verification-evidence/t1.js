const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('http://localhost:8765/index.html#inicio');await p.waitForTimeout(2500);
await p.screenshot({path:'../shots/1-home.png',fullPage:true});
await p.click('.u-go');await p.waitForTimeout(800);
await p.screenshot({path:'../shots/2-res.png',fullPage:true});
const e=await p.$('[data-exp="c-puesto-pc"]');if(e){await e.click();await p.waitForTimeout(300)}
const t=await p.$('.u-tile[data-sel]');if(t){await t.click();await p.waitForTimeout(300)}
await p.screenshot({path:'../shots/3-sel.png',fullPage:false});
await p.click('#uSbGo');await p.waitForTimeout(300);
await p.screenshot({path:'../shots/4-comp.png'});
await p.check('#uCAcc');await p.waitForTimeout(200);
await p.screenshot({path:'../shots/5-comp-ok.png'});
await p.click('#uCGo');await p.waitForTimeout(400);
await p.screenshot({path:'../shots/6-form.png'});
console.log(errs.join('\n')||'no errors');
console.log(await p.evaluate(()=>JSON.stringify({u:S.u.sel,ocup:S.u.ocupOk,f:S.u.fecha,ini:S.u.ini,res:Object.keys(S.mis).length})));
await b.close();})();
