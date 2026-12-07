const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
p.on('dialog',d=>d.accept());
await p.goto('http://localhost:8765/index.html#inicio');await p.waitForTimeout(2500);
await p.screenshot({path:'shots/a1-home.png',fullPage:true});
// flujo completo con reserva
await p.click('.u-go');await p.waitForTimeout(600);
await p.click('[data-exp="c-puesto-pc"]');await p.click('.u-tile[data-sel]');
await p.click('#uSbGo');await p.check('#uCAcc');await p.click('#uCGo');await p.waitForTimeout(300);
await p.selectOption('#rMot',{index:1});await p.check('#pLey');await p.click('#rgo');await p.waitForTimeout(2500);
await p.screenshot({path:'shots/a2-conf.png'});
const it=await p.evaluate(()=>{const x=Object.values(S.mis).sort((a,b)=>b.creada.localeCompare(a.creada))[0];return JSON.stringify({c:x.codigo,r:x.recursoId,ini:x.ini,fin:x.fin,comp:x.compromisos})});console.log('reserva',it);
await p.click('#dx');
// vista horario
await p.click('.u-seg button[data-m="horario"]');await p.waitForTimeout(500);
await p.screenshot({path:'shots/a3-grid.png'});
const cells=await p.$$('#ugrid .c:not([disabled])');console.log('celdas libres',cells.length);
await cells[Math.min(30,cells.length-1)].click();await p.waitForTimeout(300);
await p.screenshot({path:'shots/a4-gridclick.png'});
console.log(await p.evaluate(()=>JSON.stringify({sel:S.u.sel,msg:S.u.gridMsg&&S.u.gridMsg.html.replace(/<[^>]+>/g,'')})));
// volver a lista: selección conservada
await p.click('.u-seg button[data-m="lista"]');await p.waitForTimeout(300);
console.log('sel tras cambiar vista',await p.evaluate(()=>JSON.stringify(S.u.sel)), await p.$$eval('[aria-pressed="true"][data-sel]',x=>x.length));
// menú rápido -> sala de capacitaciones con 2h (excede 1h30)
await p.evaluate(()=>{S.u.fin=S.u.ini+120});
await p.click('#qresB');await p.waitForTimeout(200);await p.screenshot({path:'shots/a5-menu.png'});
await p.click('.qres-i[data-cat="c-sala-cap"]');await p.waitForTimeout(600);
await p.screenshot({path:'shots/a6-cap.png'});
// sin resultados: sala de lectura en horario ocupado
await p.evaluate(()=>{S.u.cat='c-sala-lectura';S.u.grupo='g-salas';const r=get('recursos','r-lect-01');let m=Math.ceil(nowMin()/15)*15;for(;m<1200;m+=15){if(stBase(r,S.u.fecha,m).st==='res')break}S.u.ini=m;S.u.fin=m+60;});
await p.evaluate(()=>{location.hash='#inicio'});await p.waitForTimeout(200);await p.evaluate(()=>{location.hash='#buscar'});await p.waitForTimeout(600);
await p.screenshot({path:'shots/a7-empty.png',fullPage:true});
// editar búsqueda en resultados
await p.click('#uMod');await p.waitForTimeout(200);await p.screenshot({path:'shots/a8-edit.png'});
console.log(errs.join('\n')||'no errors');
await b.close();})();
