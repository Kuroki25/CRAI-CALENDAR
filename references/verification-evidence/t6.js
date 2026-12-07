const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const v of ['plataforma','demo']){const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/'+v+'/index.html#solicitud');await p.waitForTimeout(2500);
const o=await p.$$eval('#xcS optgroup',gs=>gs.map(g=>g.label+' ('+g.querySelectorAll('option').length+')'));
console.log(v,o.join(' · '),errs.join('|')||'ok');await p.close()}
await b.close()})();
