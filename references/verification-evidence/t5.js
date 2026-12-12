const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('http://localhost:8765/index.html#inicio');await p.waitForTimeout(2500);
// simular datos antiguos guardados en el navegador
await p.evaluate(async()=>{const c=S.db.collection('servicios');await c.doc('s-capbd').update({activo:true});await c.doc('s-visitas').delete();await c.doc('s-piloso').update({nombre:'Curso Piloso'});await S.db.collection('servCategorias').doc('sc-coe').update({activo:true});await c.doc('s-break').update({activo:true});await c.doc('s-ipad').delete();await S.db.collection('servCategorias').doc('sc-cul').update({nombre:'Extensión cultural'})});
await p.waitForTimeout(500);await p.reload();await p.waitForTimeout(2500);
await p.evaluate(()=>{location.hash='#solicitud'});await p.waitForTimeout(1200);
const opts=await p.$$eval('#xcS optgroup',gs=>gs.map(g=>g.label+': '+[...g.querySelectorAll('option')].map(o=>o.textContent).join(' | ')));
console.log(opts.join('\n'));
const sel=await p.$('#xcS');await sel.scrollIntoViewIfNeeded();await p.selectOption('#xcS',{label:'Gestores bibliográficos'});
await p.screenshot({path:'shots/s1-sol.png'});
console.log(errs.join('\n')||'no errors');await b.close();})();
