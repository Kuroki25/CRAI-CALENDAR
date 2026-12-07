const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();for(const u of [process.argv[2],process.argv[3]]){const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());await p.goto(u+'#mis-reservas');await p.waitForTimeout(4000);
console.log(u.slice(-30),await p.evaluate(()=>!!document.querySelector('#pfT')&&document.querySelector('#pfDin').innerText.slice(0,60)),errs);await p.close()}await b.close()})();
