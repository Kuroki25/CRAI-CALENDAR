const {chromium}=require('playwright');
const [,,URL,tag]=process.argv;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto(URL+'#inicio');await p.waitForTimeout(4000);
const close=()=>p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))if(d.id!=='uRec')d.close()});await close();
const abrir=async(cat,dia=0)=>{await p.evaluate(()=>{location.hash='#inicio'});await p.waitForTimeout(600);await close();
  if(await p.$('#ufTipo')){await p.selectOption('#ufTipo',cat);if(dia){await p.evaluate(d=>{const f=document.getElementById('ufFecha');const x=new Date();x.setDate(x.getDate()+d);f.value=x.toISOString().slice(0,10);f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}))},dia);await p.waitForTimeout(200)}await p.click('.u-go');await p.waitForTimeout(700);await close();const s1=await p.$(`[data-exp="${cat}"]`);if(s1)await s1.click();await p.click('.u-type [data-sel]');await p.waitForTimeout(300);await p.click('#uSbGo',{force:true});await p.waitForTimeout(300);await p.check('#uRecA');await p.click('#uRecGo');await p.waitForTimeout(500)}
  else{await p.evaluate(c=>{const r=act('recursos').find(x=>x.categoriaId===c&&anyFree(x,S.f.fecha));const m=Math.ceil((nowMin()+20)/30)*30;S.sel={recursoId:r.id,fecha:S.f.fecha,ini:m,fin:m+60};openDrawer()},cat);await p.waitForTimeout(500);
   const rq=await p.$('#rqBtn, [data-rq]');if(rq){await p.evaluate(()=>{const b=document.querySelector('#rqBtn,[data-rq]');b&&b.click()});await p.waitForTimeout(300);const c=await p.$('#rqDlg input[type=checkbox]');if(c){await c.check();await p.evaluate(()=>{const g=[...document.querySelectorAll('#rqDlg button')].find(x=>/Continuar/.test(x.innerText));g&&g.click()})}await p.waitForTimeout(300)}}};
const st=()=>p.evaluate(()=>({tipo:$('#pTipo').selectedOptions[0].text,din:($('#prDin')?.innerText||'(sin bloque)').replace(/\n+/g,' / ').slice(0,160),prog:$('#pProg').value,labelVisible:!$('#pProg').closest('label').hidden}));
await abrir('c-cubiculo');
console.log(tag,'inicial',JSON.stringify(await st()));
await p.selectOption('#pTipo',{label:'Profesor'});await p.waitForTimeout(200);console.log(tag,'profesor',JSON.stringify(await st()));
await p.selectOption('#rMot',{index:1});await p.check('#pLey');
await p.click('#rgo',{force:true});await p.waitForTimeout(600);console.log(tag,'sin facultad ->',await p.$eval('#rerr',e=>e.innerText.replace(/\n/g,' | ')));
await p.selectOption('#prFac',{label:'Facultad de Ingeniería y Ciencias Básicas'});await p.waitForTimeout(100);
await p.screenshot({path:`shots/${tag}-dr-prof.png`,clip:{x:896,y:0,width:470,height:900}});
await p.click('#rgo',{force:true});await p.waitForTimeout(2500);
console.log(tag,'reserva datos',JSON.stringify(await p.evaluate(()=>{const x=Object.values(S.mis).sort((a,b)=>b.creada.localeCompare(a.creada))[0];const d=x.datos;return{c:x.codigo,prog:d.programa,campo:d.perfilCampo,fac:d.facultad}})));
console.log(tag,'perfil',JSON.stringify(await p.evaluate(()=>{const x=S.perfil;return{t:x.tipoUsuario,fac:x.facultad,prog:x.programa,dep:x.dependencia}})));
await p.click('#dx').catch(()=>{});
await p.evaluate(()=>{location.hash='#mis-reservas'});await p.waitForTimeout(1000);await close();
console.log(tag,'Mis datos',await p.evaluate(()=>$('#pfT').selectedOptions[0].text+' / '+($('#pfFac')?.value||'')));
// administrativo con búsqueda
await abrir('c-puesto-pc',1);console.log(tag,'drawer 2 prefill',JSON.stringify(await st()));
await p.selectOption('#pTipo',{label:'Administrativo'});await p.waitForTimeout(150);await p.fill('#prDep','registro');await p.waitForTimeout(150);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(250);
console.log(tag,'admin',JSON.stringify(await st()));
await p.selectOption('#rMot',{index:1});await p.$$eval('#rform [id^=x_]',els=>els.forEach(e=>{if(e.type==='checkbox')e.checked=true;else if(e.tagName==='SELECT')e.selectedIndex=1;else e.value='Prueba'}));await p.check('#pLey');await p.click('#rgo',{force:true});await p.waitForTimeout(2500);console.log(tag,'rerr2',await p.evaluate(()=>($('#rerr')?.innerText||'').replace(/\n/g,' | ')),await p.evaluate(()=>$('#drawer').innerText.slice(0,60)));
console.log(tag,'perfil 2',JSON.stringify(await p.evaluate(()=>{const x=S.perfil;return{t:x.tipoUsuario,fac:x.facultad,prog:x.programa,dep:x.dependencia}})));
await p.click('#dx').catch(()=>{});
// estudiante
await abrir('c-sala-grupal',3);await p.selectOption('#pTipo',{label:'Estudiante'});await p.waitForTimeout(150);await p.fill('#prProg','arquitectura');await p.waitForTimeout(150);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(250);
console.log(tag,'estudiante',JSON.stringify(await st()));
await p.screenshot({path:`shots/${tag}-dr-est.png`,clip:{x:896,y:0,width:470,height:900}});
console.log(tag,errs.length?errs.join('\n'):'sin errores');await b.close()})();
