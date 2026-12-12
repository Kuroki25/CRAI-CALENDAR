const {chromium,devices}=require('playwright');
const URL='file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/demo/index.html';
(async()=>{const b=await chromium.launch();
for(const [nm,opt] of [['d',{viewport:{width:1280,height:900}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(opt);const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto(URL+'#experiencia');await p.waitForTimeout(4000);
const close=async()=>{for(const id of ['#frEval','#frAviso']){await p.evaluate(i=>{const d=document.querySelector(i+'[open]');if(d)d.close()},id)}};await close();
console.log(nm,'sin pendientes:',await p.$eval('#frOb',e=>e.tagName+' '+e.innerText.replace(/\n/g,' / ')));
await p.evaluate(async()=>{const n=nowMin();const fin=Math.floor(n/15)*15-30,ini=fin-60;const items={};['c-cubiculo','c-puesto-pc'].forEach((c,i)=>{const r=act('recursos').find(x=>x.categoriaId===c);items['CR-T'+i]={codigo:'CR-T'+i,recursoId:r.id,fecha:hoy(),ini,fin,estado:'confirmada',creada:new Date().toISOString(),datos:{tipoUsuarioId:'t-est'},historial:[]}});await S.db.doc('reservas/'+S.uid).update({items})});
await p.waitForTimeout(1200);await close();await p.evaluate(()=>{location.hash='#inicio'});await p.waitForTimeout(300);await p.evaluate(()=>{location.hash='#experiencia'});await p.waitForTimeout(900);await close();
console.log(nm,'con pendientes:',await p.$eval('#frOb',e=>e.tagName+' '+e.innerText.replace(/\n/g,' / ')),'| general:',await p.$eval('.fr-ob-gen',e=>e.getAttribute('href')+' '+e.innerText.replace(/\n/g,' / ')));
await p.screenshot({path:'shots/h-'+nm+'.png',fullPage:true});
await p.click('#frOb');await p.waitForTimeout(400);console.log(nm,'abre evaluación:',await p.evaluate(()=>!!document.querySelector('#frEval[open]')));await close();
await p.click('.fr-ob-gen');await p.waitForTimeout(600);console.log(nm,'va a:',await p.evaluate(()=>location.hash),'| errores',errs);
await ctx.close()}
await b.close()})();
