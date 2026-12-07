const {chromium,devices}=require('playwright');
const URL='file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/demo/index.html';
(async()=>{const b=await chromium.launch();
for(const [nm,opt] of [['d',{viewport:{width:1280,height:900}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(opt);const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto(URL+'#mis-reservas');await p.waitForTimeout(4000);
await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
const st=async()=>p.evaluate(()=>({tipo:document.querySelector('#pfT').selectedOptions[0].text,din:document.querySelector('#pfDin').innerText.replace(/\n+/g,' / ').slice(0,200)}));
console.log(nm,'inicial',JSON.stringify(await st()),'| tipos:',await p.$$eval('#pfT option',o=>o.map(x=>x.text).join(',')));
if(nm==='d')await p.screenshot({path:'shots/md-1.png',clip:{x:600,y:150,width:680,height:750}});
// Profesor -> facultad
await p.selectOption('#pfT',{label:'Profesor'});await p.waitForTimeout(200);console.log(nm,'profesor',JSON.stringify(await st()),'opciones',await p.$$eval('#pfFac option',o=>o.length-1));
await p.click('#pf [type=submit]');await p.waitForTimeout(300);console.log(nm,'sin facultad:',await p.$eval('#pfE',e=>e.innerText));
await p.selectOption('#pfFac',{label:'Instituto de Idiomas'});await p.click('#pf [type=submit]');await p.waitForTimeout(800);
console.log(nm,'guardado prof:',JSON.stringify(await p.evaluate(()=>{const x=S.perfil;return{t:x.tipoUsuario,f:x.facultad,p:x.programa,d:x.dependencia}})));
// Administrativo -> dependencia combobox
await p.selectOption('#pfT',{label:'Administrativo'});await p.waitForTimeout(200);console.log(nm,'admin',JSON.stringify(await st()));
await p.fill('#pfDep','vicerr acad');await p.waitForTimeout(200);console.log(nm,'búsqueda:',await p.$$eval('#pfDep-lb [role=option]',o=>o.map(x=>x.innerText).join(' | ')));
await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');
if(nm==='d')await p.screenshot({path:'shots/md-2.png',clip:{x:600,y:150,width:680,height:750}});
await p.click('#pf [type=submit]');await p.waitForTimeout(800);
console.log(nm,'guardado adm:',JSON.stringify(await p.evaluate(()=>{const x=S.perfil;return{t:x.tipoUsuario,f:x.facultad,p:x.programa,d:x.dependencia}})));
// Estudiante -> programa
await p.selectOption('#pfT',{label:'Estudiante'});await p.waitForTimeout(200);
await p.fill('#pfProg','ing datos');await p.waitForTimeout(200);console.log(nm,'prog búsqueda:',await p.$$eval('#pfProg-lb li',o=>o.map(x=>x.innerText).join(' | ')));
await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.fill('#pfSem','4');
if(nm==='d')await p.screenshot({path:'shots/md-3.png',clip:{x:600,y:150,width:680,height:750}});
await p.click('#pf [type=submit]');await p.waitForTimeout(800);
console.log(nm,'guardado est:',JSON.stringify(await p.evaluate(()=>{const x=S.perfil;return{t:x.tipoUsuario,f:x.facultad,n:x.nivelPrograma,p:x.programa,s:x.semestre,d:x.dependencia}})));
// Invitado
await p.selectOption('#pfT',{label:'Invitado'});await p.waitForTimeout(200);console.log(nm,'invitado',JSON.stringify(await st()));
// recarga conserva
await p.reload();await p.waitForTimeout(3500);await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});console.log(nm,'tras recargar',JSON.stringify(await st()),await p.$eval('#pfProg',i=>i.value));
// prefill en reserva
await p.evaluate(()=>{location.hash='#inicio'});await p.waitForTimeout(1500);
const ok=await p.evaluate(()=>{const c=document.querySelector('#grid [data-r][data-s]:not([disabled]), #grid button.slot:not([disabled])');if(c){c.click();return true}return false});await p.waitForTimeout(600);
console.log(nm,'reserva pProg:',await p.evaluate(()=>document.getElementById('pProg')?.value||'(sin drawer)'),'| errores',errs);
await ctx.close()}
await b.close()})();
