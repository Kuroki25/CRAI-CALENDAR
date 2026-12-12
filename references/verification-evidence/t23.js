const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/demo/index.html');await p.waitForTimeout(3500);
console.log(await p.evaluate(()=>{const it=allItems().slice(0,3).map(x=>x.datos?.programa);return JSON.stringify({nprog:C('programas').length,ej:it,fac:it.map(v=>xFac({programa:v})),otros:[...document.querySelectorAll('x')].length})}));
await b.close()})();
