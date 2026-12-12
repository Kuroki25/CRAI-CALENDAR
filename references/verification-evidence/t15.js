const {chromium,devices}=require('playwright');
const URL='file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/demo/index.html';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:1000},acceptDownloads:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
const ce=async()=>{if(await p.evaluate(()=>!!document.querySelector('#frEval[open]')))await p.click('#frEX')};
await p.goto(URL+'#inicio');await p.waitForTimeout(4500);await ce();
await p.evaluate(()=>{location.hash='#encuesta-enc-general'});await p.waitForTimeout(1200);await ce();
console.log('0 título:',await p.$eval('#xsurvey h1',e=>e.innerText));
await p.click('label:has([name=pfTipo]):has-text("Profesor") input');await p.selectOption('#pfFac','Facultad de Ingeniería y Ciencias Básicas');
if(await p.$('#xiS'))await p.selectOption('#xiS',{index:1});await p.check('#xiL');await p.click('#xiGo');await p.waitForTimeout(1200);
console.log('1 sección:',await p.$eval('.eg-st',e=>e.innerText),'| progreso',await p.$eval('.eg-pl',e=>e.innerText.replace(/\n/g,' ')));
// validación vacía
await p.click('#egNext');await p.waitForTimeout(300);
console.log('2 errores:',await p.$eval('#egE',e=>e.innerText),'| marcadas',await p.$$eval('.eg-q.bad',x=>x.length));
// condicional P1
await p.click('.eg-list label:has-text("No la visito") input');await p.waitForTimeout(150);
console.log('3 campo «por qué» visible:',await p.$eval('.eg-sub[data-q="g1_otro"]',e=>!e.hidden));
await p.click('#egNext');await p.waitForTimeout(300);console.log('   falta motivo:',await p.$eval('[data-b="g1"] .eg-err',e=>e.innerText));
await p.fill('[name=g1_otro]','Estudio desde casa');
await p.click('.eg-checks label:has-text("Para leer.") input');await p.click('.eg-checks label:has-text("Otro. ¿Cuál?") input');await p.waitForTimeout(150);
await p.click('#egNext');await p.waitForTimeout(300);console.log('4 falta «otro»:',await p.$eval('[data-b="g2"] .eg-err',e=>e.innerText));
await p.fill('[name=g2_otro]','Usar la impresora');await p.screenshot({path:'shots/e1-s1.png',fullPage:true});
await p.click('#egNext');await p.waitForTimeout(800);
console.log('5 avanzó a:',await p.$eval('.eg-st',e=>e.innerText),'| paso guardado',await p.evaluate(()=>S.x.respMias[S.x.cur.rid].paso));
// sección 2: matriz de una fila + pregunta simple
await p.click('#egNext');await p.waitForTimeout(300);console.log('6 matriz falta:',await p.$eval('[data-b="g3"] .eg-err',e=>e.innerText));
const fillSec=async()=>{await p.evaluate(()=>{const f=document.querySelector('#egf');const names=new Set([...f.querySelectorAll('input[type=radio]')].map(i=>i.name));names.forEach(n=>{if(!f.querySelector(`[name="${n}"]:checked`)){const ops=[...f.querySelectorAll(`[name="${n}"]`)];const i=ops[Math.min(3,ops.length-1)];i.checked=true;i.dispatchEvent(new Event('change',{bubbles:true}))}});f.querySelectorAll('textarea').forEach(t=>{if(!t.closest('[hidden]')&&!t.value){t.value='Más mesas y enchufes';t.dispatchEvent(new Event('input',{bubbles:true}))}})})};
await fillSec();await p.click('#egNext');await p.waitForTimeout(600);
await p.screenshot({path:'shots/e2-matriz.png',fullPage:true});
// volver y verificar conservación
await p.click('#egPrev');await p.waitForTimeout(300);await p.click('#egPrev');await p.waitForTimeout(300);
console.log('7 al regresar a la sección 1 conserva:',await p.evaluate(()=>({g1:document.querySelector('[name=g1]:checked')?.value,otro:document.querySelector('[name=g1_otro]').value,g2:[...document.querySelectorAll('[name=g2]:checked')].map(i=>i.value).length})));
await p.click('#egNext');await p.waitForTimeout(500);await p.click('#egNext');await p.waitForTimeout(500);
// guardar y continuar después
await p.click('#egSave');await p.waitForTimeout(800);
await p.evaluate(()=>{location.hash='#encuesta-enc-general'});await p.waitForTimeout(1200);
console.log('8 aviso de continuar:',await p.$eval('.eg-resume',e=>e.innerText.replace(/\n/g,' ')));
await p.click('#egResume');await p.waitForTimeout(600);console.log('   retoma en:',await p.$eval('.eg-st',e=>e.innerText));
for(let k=0;k<12;k++){if(!(await p.$('#egf')))break;await fillSec();await p.click('#egNext');await p.waitForTimeout(500)}
await p.screenshot({path:'shots/e3-final.png'});
await p.click('#egFin');await p.waitForTimeout(1500);await p.screenshot({path:'shots/e4-ok.png'});
console.log('9 confirmación:',await p.$eval('.eg-ok h2',e=>e.innerText));
const it=await p.evaluate(async()=>{const s=await S.db.doc('respuestas/'+S.uid).get();return Object.values(s.data().items).filter(r=>r.encuestaId==='enc-general'&&r.completa&&r.respuestas.g1).at(-1)});
console.log('10 guardada: claves',Object.keys(it.respuestas).length,'g1',it.respuestas.g1,'| g1_otro',it.respuestas.g1_otro,'| g2',JSON.stringify(it.respuestas.g2),'| g5_1',it.respuestas.g5_1,'| g18',it.respuestas.g18,'| perfil',it.perfil.tipoUsuario,it.perfil.facultad,'| fecha',it.finalizada);
// panel
await p.click('.demobar button[data-v="admin"]');await p.waitForTimeout(800);await p.evaluate(()=>{location.hash='#admin'});await p.waitForTimeout(1200);await ce();
await p.click('#snav button[data-t="xperfiles"]');await p.waitForTimeout(800);
for(const v of ['uso','satisfaccion','tipos','preguntas','comentarios']){await p.click(`.eg-vt button[data-v="${v}"]`);await p.waitForTimeout(400);await p.screenshot({path:`shots/e5-${v}.png`,fullPage:true});console.log('11 vista',v,'ok',(await p.$eval('#abody',e=>e.innerText.length)))}
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.click('#pfCsv')]);console.log('12 CSV',dl?dl.suggestedFilename():'sin descarga (revisar)');
console.log(errs.join('\n')||'sin errores');
const m=await b.newPage({...devices['iPhone 13']});await m.route(/googleapis|gstatic|cdnjs/,r=>r.abort());await m.goto(URL+'#encuesta-enc-general');await m.waitForTimeout(4500);
if(await m.evaluate(()=>!!document.querySelector('#frEval[open]')))await m.click('#frEX');
await m.click('label:has([name=pfTipo]):has-text("Estudiante") input');await m.fill('#pfProg','derecho');await m.keyboard.press('ArrowDown');await m.keyboard.press('Enter');
if(await m.$('#xiS'))await m.selectOption('#xiS',{index:1});await m.check('#xiL');await m.click('#xiGo');await m.waitForTimeout(1000);
await m.evaluate(()=>{const it=S.x.respMias[S.x.cur.rid];it.paso=2});await m.evaluate(()=>{S.x.encRendered=null;xEncuestaView()});await m.waitForTimeout(500);
await m.screenshot({path:'shots/e6-movil.png'});
await b.close()})();
