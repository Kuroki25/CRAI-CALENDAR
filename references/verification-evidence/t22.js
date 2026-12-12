const {chromium}=require('playwright');
const URL='file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/demo/index.html';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto(URL);await p.waitForTimeout(3500);const close=()=>p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});await close();
await p.click('.demobar button[data-v="admin"]');await p.waitForTimeout(800);await p.evaluate(()=>{location.hash='#admin'});await p.waitForTimeout(1200);await close();
for(const t of ['xinformes','xindicadores','xresumen']){await p.click(`#snav button[data-t="${t}"]`);await p.waitForTimeout(700);await close();
 const info=await p.evaluate(()=>{const g=id=>{const s=document.getElementById(id);if(!s)return null;return{n:s.querySelectorAll('option').length-1,grupos:[...s.querySelectorAll('optgroup')].map(o=>o.label+' ('+o.children.length+')')}};return{prog:g('xdPr'),fac:g('xdF'),cat:g('xdC'),serv:g('xdS'),dep:g('xdDep')}});
 console.log(t,JSON.stringify(info))}
console.log('fac opts',await p.$$eval('#xdF option',o=>o.map(x=>x.text).join(' | ')));
console.log('cat opts',await p.$$eval('#xdC option',o=>o.map(x=>x.text).join(' | ')));
const kp=()=>p.evaluate(()=>{const M=xRange(S.x.d.desde,S.x.d.hasta);return `R${M.RC.length} K${M.K.length} V${M.V.length}`});
await p.selectOption('#xdP','anio');await p.waitForTimeout(500);console.log('todo',await kp());
await p.selectOption('#xdF',{label:'Facultad de Ingeniería y Ciencias Básicas'});await p.waitForTimeout(500);console.log('fac ing',await kp(),'| selected',await p.$eval('#xdF',s=>s.selectedOptions[0].text));
await p.selectOption('#xdF','');await p.waitForTimeout(400);
const anyProg=await p.evaluate(()=>{const M=xRange(S.x.d.desde,S.x.d.hasta);return M.RC.map(r=>r.perfil?.programa).find(Boolean)||''});console.log('programa ejemplo',anyProg);
if(anyProg){await p.selectOption('#xdPr',{label:anyProg}).catch(e=>console.log('no está en lista',e.message.slice(0,80)));await p.waitForTimeout(400);console.log('prog',await kp())}
await p.selectOption('#xdPr','');await p.waitForTimeout(300);
await p.selectOption('#xdS',{label:'Sala de estudio en grupo'});await p.waitForTimeout(400);console.log('serv salas',await kp());
await p.screenshot({path:'shots/inf.png',fullPage:false});
console.log('errores',errs);await b.close()})();
