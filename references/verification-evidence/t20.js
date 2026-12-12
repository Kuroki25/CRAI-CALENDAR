const {chromium}=require('playwright');
const URL='file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/demo/index.html';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto(URL+'#mis-reservas');await p.waitForTimeout(4000);await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
await p.selectOption('#pfT',{label:'Administrativo'});await p.fill('#pfDep','rectoria');await p.waitForTimeout(150);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.click('#pf [type=submit]');await p.waitForTimeout(800);
await p.evaluate(()=>{location.hash='#inicio'});await p.waitForTimeout(1500);
await p.evaluate(()=>{const r=act('recursos').find(x=>!x.requiereAprobacion&&x.reservable!==false);S.sel={recursoId:r.id,fecha:S.f?.fecha||hoy(),ini:nowMin()+60,fin:nowMin()+120};openDrawer()});await p.waitForTimeout(600);
console.log('reserva pProg:',await p.evaluate(()=>document.getElementById('pProg')?.value),'| tipo',await p.evaluate(()=>document.getElementById('pTipo')?.selectedOptions[0]?.text),errs);
// old free-text value hint
await p.evaluate(async()=>{await S.db.doc('perfiles/'+S.uid).set({...S.perfil,tipoUsuarioId:'t-col',dependencia:'',programa:'Oficina de compras'})});
await p.evaluate(()=>{location.hash='#mis-reservas'});await p.waitForTimeout(1200);await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
console.log('dato anterior:',await p.$eval('#pfDin',e=>e.innerText.replace(/\n+/g,' / ')));
await p.screenshot({path:'shots/md-4.png',clip:{x:600,y:150,width:680,height:650}});
await b.close()})();
