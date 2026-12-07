const {chromium}=require('playwright');
const [,,URL]=process.argv;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());await p.goto(URL+'#inicio');await p.waitForTimeout(4000);
await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
const n=await p.evaluate(()=>{const r=act('recursos').find(x=>x.categoriaId==='c-cubiculo');const f=addDays(hoy(),3);S.f.fecha=f;subOcup(f);return r.id});await p.waitForTimeout(800);
await p.evaluate(id=>{const f=S.f.fecha;S.sel={recursoId:id,fecha:f,ini:600,fin:660};openDrawer()},n);await p.waitForTimeout(500);
console.log('bloque',await p.evaluate(()=>($('#prDin')?.innerText||'(no)').replace(/\n+/g,' / ').slice(0,120)),'| tipo',await p.evaluate(()=>$('#pTipo').selectedOptions[0]?.text));
await p.selectOption('#pTipo',{label:'Investigador'});await p.waitForTimeout(150);await p.selectOption('#prFac',{label:'Instituto de Idiomas'});
await p.fill('#pNom','Ana Prueba');await p.fill('#pCod','123456');await p.fill('#pMail','ana@uao.edu.co');await p.selectOption('#rMot',{index:1});await p.check('#pLey');
// aceptar recomendaciones
await p.evaluate(()=>{const b=[...document.querySelectorAll('#drawer button')].find(x=>/recomendaciones/i.test(x.innerText));b&&b.click()});await p.waitForTimeout(300);
await p.evaluate(()=>{const d=document.querySelector('dialog[open]');if(d){const c=d.querySelector('input[type=checkbox]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));const g=[...d.querySelectorAll('button')].find(x=>/Continuar/.test(x.innerText));g&&g.click()}});await p.waitForTimeout(300);
await p.click('#rgo',{force:true});await p.waitForTimeout(2500);
console.log('drawer',await p.evaluate(()=>$('#drawer').innerText.slice(0,40).replace(/\n/g,' ')),'| rerr',await p.evaluate(()=>($('#rerr')?.innerText||'').replace(/\n/g,' ')));
console.log('perfil',JSON.stringify(await p.evaluate(()=>({t:S.perfil?.tipoUsuario,f:S.perfil?.facultad,p:S.perfil?.programa}))),'datos',JSON.stringify(await p.evaluate(()=>{const x=Object.values(S.mis).sort((a,b)=>b.creada.localeCompare(a.creada))[0];return x&&{c:x.datos.perfilCampo,f:x.datos.facultad,rec:!!x.recomendaciones}})));
console.log(errs.length?errs.join('\n'):'sin errores');await b.close()})();
