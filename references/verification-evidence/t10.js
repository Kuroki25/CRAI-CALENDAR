const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>errs.push('c:'+m.text()));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/demo/index.html#inicio');await p.waitForTimeout(3000);
await p.evaluate(()=>{S.f.cat='c-sala-grupal';renderGrid()});await p.waitForTimeout(300);
const cells=await p.$$('#grid .c:not([disabled])');await cells[0].click();await p.waitForTimeout(300);
console.log(await p.evaluate(()=>({sel:S.sel,drawer:!document.getElementById('drawer').hidden,rform:!!document.getElementById('rform'),box:!!document.getElementById('rqBox'),css:!!document.getElementById('rqCss'),rgo:document.getElementById('rgo')?.outerHTML.slice(0,150),wrapped:String(crearReserva).slice(0,60)})));
console.log(errs.slice(0,5).join('\n'));await p.screenshot({path:'shots/t10.png'});await b.close()})();
