const {chromium,devices}=require('playwright');
const URL='file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/demo/index.html';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:900}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto(URL+'#mis-reservas');await p.waitForTimeout(5500);
// cerrar evaluaciones automáticas de reservas de ejemplo ya terminadas, si aparecen
const pre=await p.evaluate(()=>!!document.querySelector('#frEval[open]'));console.log('evaluación de ejemplo al abrir:',pre);
if(pre)await p.click('#frEX');
const mk=async(code,estado,finOff)=>p.evaluate(async([code,estado])=>{const r=act('recursos').find(x=>x.categoriaId==='c-cubiculo');const n=nowMin();const ini=Math.floor(n/15)*15-30,fin=Math.floor(n/15)*15+30;
  try{await claim(r.id,hoy(),ini,fin,code,'reservado')}catch(e){}
  await S.db.doc('reservas/'+S.uid).update({items:{[code]:{codigo:code,recursoId:r.id,fecha:hoy(),ini,fin,estado,creada:new Date().toISOString(),datos:{nombre:'Prueba',tipoUsuarioId:'t-est',programa:'INGENIERIA INFORMATICA'},historial:[]}}});return{ini,fin}},[code,estado]);
const A=await mk('CR-TEST-A','confirmada');
const finA=await p.evaluate(([f])=>parseD(hoy()).getTime()+f*60000,[A.fin]);
// 1) faltan 9:30 → aparece el aviso
await p.evaluate(([f])=>CRAI_FIN_RESERVA._setOffset(f-9.5*60000-Date.now()),[finA]);await p.waitForTimeout(1600);
const av=await p.evaluate(()=>({open:!!document.querySelector('#frAviso[open]'),cd:document.querySelector('#frCd')?.textContent}));console.log('1 aviso',JSON.stringify(av));
await p.screenshot({path:'shots/f1-aviso.png'});
await p.click('#frOk');await p.waitForTimeout(2500);
console.log('2 tras Entendido, reaparece?',await p.evaluate(()=>!!document.querySelector('#frAviso[open]')),'avisoFin guardado',await p.evaluate(()=>!!S.mis['CR-TEST-A'].avisoFin));
// recarga: no debe repetirse
await p.reload();await p.waitForTimeout(5500);if(await p.evaluate(()=>!!document.querySelector('#frEval[open]')))await p.click('#frEX');
await p.evaluate(([f])=>CRAI_FIN_RESERVA._setOffset(f-8*60000-Date.now()),[finA]);await p.waitForTimeout(1600);
console.log('3 tras recargar, aviso repetido?',await p.evaluate(()=>!!document.querySelector('#frAviso[open]')));
// cancelada: sin aviso
const C=await mk('CR-TEST-C','cancelada');
await p.waitForTimeout(1500);console.log('4 cancelada genera aviso?',await p.evaluate(()=>document.querySelector('#frAviso[open]')?document.querySelector('.fr-ctx').innerText:false));
// 5) termina la reserva → encuesta
await p.evaluate(([f])=>CRAI_FIN_RESERVA._setOffset(f+5000-Date.now()),[finA]);await p.waitForTimeout(1600);
const ev=await p.evaluate(()=>({open:!!document.querySelector('#frEval[open]'),ctx:document.querySelector('#frEval .fr-k')?.innerText}));console.log('5 encuesta',JSON.stringify(ev));
await p.screenshot({path:'shots/f2-encuesta.png'});
console.log('   enviar deshabilitado sin estrellas:',await p.$eval('#frSend',b=>b.disabled));
await p.click('#frEval .fr-star:nth-child(4)');await p.click('#frEval [name=q2][value="5"]');await p.click('#frEval [name=q3][value="4"]');await p.click('#frEval [name=q4][value="Sí, totalmente"]');await p.click('#frEval [name=q5][value="Sí"]');
await p.fill('#frEval textarea','Muy cómodo y silencioso.');await p.screenshot({path:'shots/f3-llena.png'});
await p.click('#frSend');await p.waitForTimeout(1200);await p.screenshot({path:'shots/f4-gracias.png'});
const saved=await p.evaluate(async()=>{const s=await S.db.doc('respuestas/'+S.uid).get();return s.data().items['fr-CR-TEST-A']});console.log('6 guardada',JSON.stringify({res:saved.reservaId,u:!!saved.usuarioId,rec:saved.recursoId,f:saved.fechaReserva,c:saved.calificacion,com:saved.comentario,env:saved.finalizada,enc:saved.encuestaId,serv:saved.servicioId}));
await p.click('#frClose');await p.waitForTimeout(2500);
console.log('7 reaparece encuesta?',await p.evaluate(()=>!!document.querySelector('#frEval[open]')));
await p.evaluate(()=>CRAI_FIN_RESERVA.abrirEvaluacion({...S.mis['CR-TEST-A'],codigo:'CR-TEST-A'}));await p.waitForTimeout(300);
console.log('8 se puede abrir otra vez?',await p.evaluate(()=>!!document.querySelector('#frEval[open]')));
// 9) Finalizar mi uso
const B=await mk('CR-TEST-B','en_curso');const finB=await p.evaluate(([f])=>parseD(hoy()).getTime()+f*60000,[B.fin]);
await p.evaluate(([f])=>CRAI_FIN_RESERVA._setOffset(f-7*60000-Date.now()),[finB]);await p.waitForTimeout(1600);
await p.click('#frFin');await p.waitForTimeout(1500);
console.log('9 finalizar',JSON.stringify(await p.evaluate(()=>({estado:S.mis['CR-TEST-B'].estado,obs:S.mis['CR-TEST-B'].checkout?.obs,encuesta:!!document.querySelector('#frEval[open]')}))));
await p.click('#frLater');await p.waitForTimeout(1600);
console.log('10 recordar más tarde: cerrada',await p.evaluate(()=>!document.querySelector('#frEval[open]')));
await p.evaluate(()=>{location.hash='#inicio'});await p.waitForTimeout(300);await p.evaluate(()=>{location.hash='#mis-reservas'});await p.waitForTimeout(800);
await p.screenshot({path:'shots/f5-mis.png',fullPage:false});
console.log('11 botones en Mis reservas',await p.$$eval('.fr-cal',x=>x.length),'calificadas',await p.$$eval('.fr-done',x=>x.length));
// panel del personal
await p.click('.demobar button[data-v="admin"]');await p.waitForTimeout(800);await p.evaluate(()=>{location.hash='#admin'});await p.waitForTimeout(1200);
await p.click('#snav button[data-t="xevalres"]');await p.waitForTimeout(800);await p.screenshot({path:'shots/f6-panel.png'});
console.log('12 panel filas',await p.$$eval('.fr-tab tbody tr',x=>x.length));
console.log(errs.join('\n')||'sin errores');
const m=await b.newContext({...devices['iPhone 13']});const mp=await m.newPage();await mp.route(/googleapis|gstatic|cdnjs/,r=>r.abort());await mp.goto(URL+'#mis-reservas');await mp.waitForTimeout(5500);
await mp.evaluate(()=>{const x=Object.entries(S.mis)[0];CRAI_FIN_RESERVA.abrirAviso({...x[1],codigo:'Z-'+x[0],fin:nowMin()+9})});await mp.waitForTimeout(500);await mp.screenshot({path:'shots/f7-maviso.png'});
await mp.evaluate(()=>{document.querySelector('#frAviso').close();const x=Object.entries(S.mis)[0];CRAI_FIN_RESERVA.abrirEvaluacion({...x[1],codigo:'Z2-'+x[0]})});await mp.waitForTimeout(500);await mp.screenshot({path:'shots/f8-meval.png'});
await b.close()})();
