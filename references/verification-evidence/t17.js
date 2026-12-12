const {chromium,devices}=require('playwright');
const URL='file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/demo/index.html';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:950},acceptDownloads:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto(URL+'#experiencia');await p.waitForTimeout(5000);
const close=async()=>{for(const id of ['#frEval','#frAviso']){if(await p.evaluate(i=>!!document.querySelector(i+'[open]'),id))await p.evaluate(i=>document.querySelector(i).close(),id)}};
await close();
console.log('1 encabezado:',await p.$eval('#app .page h2',e=>e.innerText),'| pendientes listadas',await p.$$eval('.fr-pend',x=>x.length));
// reservas de prueba: una por cada uno de los 9 espacios (terminadas hace 30 min), una cancelada y una pendiente
const cats=['c-sala-lectura','c-sala-cap','c-sala-grupal','c-cubiculo','c-puesto-pc','c-zona-gamer','c-zona-av','c-zona-cine','c-digicampus'];
await p.evaluate(async(cats)=>{const n=nowMin();const fin=Math.floor(n/15)*15-30,ini=fin-60;const items={};
  cats.forEach((c,i)=>{const r=act('recursos').find(x=>x.categoriaId===c);items['CR-T'+i]={codigo:'CR-T'+i,recursoId:r.id,fecha:hoy(),ini,fin,estado:'confirmada',creada:new Date().toISOString(),datos:{tipoUsuarioId:'t-est'},historial:[]}});
  const r0=act('recursos').find(x=>x.categoriaId==='c-cubiculo');
  items['CR-CAN']={codigo:'CR-CAN',recursoId:r0.id,fecha:hoy(),ini,fin,estado:'cancelada',creada:'',historial:[]};
  items['CR-PEN']={codigo:'CR-PEN',recursoId:act('recursos').find(x=>x.categoriaId==='c-digicampus').id,fecha:hoy(),ini,fin,estado:'pendiente',creada:'',historial:[]};
  items['CR-FUT']={codigo:'CR-FUT',recursoId:r0.id,fecha:hoy(),ini:n+60,fin:n+120,estado:'confirmada',creada:'',historial:[]};
  await S.db.doc('reservas/'+S.uid).update({items})},cats);
await p.waitForTimeout(1500);await close();
const pend=await p.evaluate(()=>CRAI_FIN_RESERVA.pendientes().map(x=>x.codigo));
console.log('2 pendientes generadas: 9 espacios?',['CR-T0','CR-T1','CR-T2','CR-T3','CR-T4','CR-T5','CR-T6','CR-T7','CR-T8'].every(c=>pend.includes(c)),'| cancelada',pend.includes('CR-CAN'),'| pendiente aprobación',pend.includes('CR-PEN'),'| aún activa',pend.includes('CR-FUT'));
const ids=[];for(let i=0;i<9;i++){await p.evaluate(c=>CRAI_FIN_RESERVA.abrirEvaluacion({...S.mis[c],codigo:c}),'CR-T'+i);await p.waitForTimeout(150);ids.push(await p.$eval('.fr-esp b',e=>e.innerText));await p.evaluate(()=>document.querySelector('#frEval').close())}
console.log('3 espacio identificado:',ids.join(' | '));
// flujo completo con CR-T2
await p.evaluate(()=>CRAI_FIN_RESERVA.abrirEvaluacion({...S.mis['CR-T2'],codigo:'CR-T2'}));await p.waitForTimeout(300);
await p.screenshot({path:'shots/g1-paso1.png'});
await p.click('#frNext');await p.waitForTimeout(200);
await p.click('#frNext');await p.waitForTimeout(200);console.log('4 validación paso 2:',await p.$eval('#frEE',e=>e.innerText));
await p.screenshot({path:'shots/g2-err.png'});
const pickR=async(n,v)=>p.click(`#frEval input[name=${n}][value="${v}"]`,{force:true});
await pickR('p2',4);await pickR('p3','Sí, parcialmente');await pickR('p4',5);await pickR('p5','Fue parcialmente suficiente');await pickR('p6','No recibí atención del personal');await pickR('p7',4);
await p.screenshot({path:'shots/g3-paso2.png'});
await p.click('#frNext');await p.waitForTimeout(200);
await p.click('#frEval input[name=p8][value="Conectividad a internet"]',{force:true});await p.click('#frEval input[name=p8][value="Otro"]',{force:true});
await p.click('#frSend');await p.waitForTimeout(300);console.log('5 «Otro» sin texto:',await p.$eval('[data-q=p8] .fr-err',e=>e.innerText));
await p.click('#frEval input[name=p8][value="No tengo recomendaciones"]',{force:true});console.log('   «No tengo recomendaciones» deja solo:',await p.$$eval('#frEval [name=p8]:checked',x=>x.map(i=>i.value)));
await p.click('#frEval input[name=p8][value="No tengo recomendaciones"]',{force:true});await p.click('#frEval input[name=p8][value="Otro"]',{force:true});await p.fill('#frEval [name=p8_otro]','Más enchufes');
await p.screenshot({path:'shots/g4-paso3.png'});
await p.click('#frPrev');await p.waitForTimeout(150);console.log('6 al volver conserva p7:',await p.$eval('#frEval [name=p7]:checked',i=>i.value));await p.click('#frNext');await p.waitForTimeout(150);
console.log('   p8 conservado:',await p.$$eval('#frEval [name=p8]:checked',x=>x.map(i=>i.value)));
await p.click('#frSend');await p.waitForTimeout(1200);await p.screenshot({path:'shots/g5-ok.png'});
console.log('7 confirmación:',await p.$eval('.fr-gracias h2',e=>e.innerText));
const it=await p.evaluate(async()=>{const s=await S.db.doc('respuestas/'+S.uid).get();return s.data().items['fr-CR-T2']});
console.log('8 guardada:',JSON.stringify({id:it.evaluacionId,res:it.reservaId,u:!!it.usuarioId,esp:it.espacio,piso:it.piso,f:it.fechaReserva,hi:it.horaInicio,hf:it.horaFin,e:it.estadoEspacio,r:it.recursosMobiliario,fa:it.facilidadReserva,t:it.tiempoSuficiente,a:it.atencion,sa:it.sinAtencion,g:it.satisfaccionGeneral,m:it.aspectosMejorar,o:it.otroAspecto,env:!!it.enviada}));
await p.click('#frClose');await p.evaluate(()=>CRAI_FIN_RESERVA.abrirEvaluacion({...S.mis['CR-T2'],codigo:'CR-T2'}));await p.waitForTimeout(300);
console.log('9 segunda evaluación bloqueada:',!(await p.evaluate(()=>!!document.querySelector('#frEval[open]'))));
// recordarme más tarde
await p.evaluate(()=>CRAI_FIN_RESERVA.abrirEvaluacion({...S.mis['CR-T3'],codigo:'CR-T3'}));await p.waitForTimeout(200);await p.click('#frLater');
await p.evaluate(()=>{location.hash='#inicio'});await p.waitForTimeout(300);await p.evaluate(()=>{location.hash='#experiencia'});await p.waitForTimeout(800);await close();
console.log('10 sigue pendiente en Tu experiencia:',await p.$$eval('[data-fr-ev]',x=>x.map(b=>b.dataset.frEv).includes('CR-T3')),'| CR-T2 ya no:',!(await p.$$eval('[data-fr-ev]',x=>x.map(b=>b.dataset.frEv).includes('CR-T2'))));
await p.screenshot({path:'shots/g6-exp.png',fullPage:true});
// panel
await p.click('.demobar button[data-v="admin"]');await p.waitForTimeout(800);await p.evaluate(()=>{location.hash='#admin'});await p.waitForTimeout(1200);await close();
await p.click('#snav button[data-t="xevalres"]');await p.waitForTimeout(800);
console.log('11 panel KPIs:',await p.$$eval('.fr-kpis>div',x=>x.map(d=>d.innerText.replace(/\n/g,' ')).join(' | ')));
await close();const dm=await p.$('#frDemo');console.log('   botón demo',!!dm);if(dm){await dm.click();await p.waitForTimeout(2500)}
await p.selectOption('#frPer','90');await p.waitForTimeout(500);
console.log('12 tras datos demo:',await p.$$eval('.fr-kpis>div',x=>x.slice(0,4).map(d=>d.innerText.replace(/\n/g,' ')).join(' | ')),'| pisos',await p.$$eval('.fr-piso b',x=>x.map(e=>e.innerText).join(' / ')));
await p.screenshot({path:'shots/g7-panel.png',fullPage:true});
await close();await p.click('.fr-piso[data-piso="3"]');await p.waitForTimeout(300);console.log('13 filtro piso 3: filas detalle',await p.$$eval('.fr-tab:last-of-type tbody tr',x=>x.length));
await p.selectOption('#frS','pend');await p.waitForTimeout(300);console.log('   pendientes piso 3',await p.$$eval('.fr-tab tbody tr',x=>x.length));
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.click('#frCsv')]);console.log('14 CSV',dl?dl.suggestedFilename():'sin descarga');
console.log(errs.join('\n')||'sin errores');
const m=await b.newPage({...devices['iPhone 13']});await m.route(/googleapis|gstatic|cdnjs/,r=>r.abort());await m.goto(URL+'#experiencia');await m.waitForTimeout(5000);
await m.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();const x=Object.entries(S.mis)[0];CRAI_FIN_RESERVA.abrirEvaluacion({...x[1],codigo:'ZZ-'+x[0]})});await m.waitForTimeout(300);
await m.evaluate(()=>document.querySelector('#frNext').click());await m.waitForTimeout(300);await m.screenshot({path:'shots/g8-movil.png'});
await b.close()})();
