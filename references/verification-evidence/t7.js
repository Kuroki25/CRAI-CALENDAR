const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const v of ['plataforma','demo']){const p=await b.newPage();
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/'+v+'/index.html#inicio');await p.waitForTimeout(2500);
await p.evaluate(()=>{location.hash='#solicitud'});await p.waitForTimeout(1500);
const o=await p.$$eval('#xcS optgroup',gs=>gs.map(g=>g.label+' ('+g.querySelectorAll('option').length+')'));
console.log(v,o.join(' · ')||(await p.$eval('#app',e=>e.innerText.slice(0,200))));await p.close()}
await b.close()})();
