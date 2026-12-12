const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const v of ['demo','plataforma']){
const p=await b.newPage({viewport:{width:1366,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/'+v+'/index.html#inicio');await p.waitForTimeout(3000);
// elegir una sala grupal libre desde la grilla existente
await p.evaluate(()=>{S.f.cat='c-sala-grupal';renderGrid()});await p.waitForTimeout(300);
const cells=await p.$$('#grid .c:not([disabled])');
if(!cells.length){console.log(v,'sin celdas');continue}
await cells[0].click();await p.waitForTimeout(300);
await p.evaluate(()=>{const s=S.sel,r=get('recursos',s.recursoId);let f=s.ini+60;if(rangeFree(r,s.fecha,s.ini,f)){s.fin=f;syncTimes(true)}});await p.waitForTimeout(300);
const st=await p.evaluate(()=>({box:!!document.getElementById('rqBox'),lock:document.getElementById('rgo').getAttribute('aria-disabled')}));
await p.screenshot({path:`shots/v-${v}-1.png`});
// intentar confirmar sin aceptar
await p.selectOption('#rMot',{index:1});await p.check('#pLey');
await p.$$eval('#rform [id^=x_]',els=>els.forEach(e=>{if(e.type==='checkbox')e.checked=true;else if(e.tagName==='SELECT')e.selectedIndex=1;else e.value='Proyecto de clase'}));
await p.fill('#rPers','3');if(!(await p.inputValue('#pNom'))){await p.fill('#pNom','Prueba Usuario');await p.fill('#pCod','1234567');await p.fill('#pMail','prueba@uao.edu.co');await p.selectOption('#pTipo',{index:1});await p.evaluate(()=>{document.getElementById('pProg').value='INGENIERIA INFORMATICA'})}
const n0=await p.evaluate(()=>Object.keys(S.mis).length);
await p.evaluate(()=>document.getElementById('rgo').click());await p.waitForTimeout(700);
const n1=await p.evaluate(()=>Object.keys(S.mis).length);const open1=await p.$eval('#rqDlg',d=>d.open);
await p.screenshot({path:`shots/v-${v}-2.png`});
await p.check('#rqA');await p.click('#rqGo');await p.waitForTimeout(300);
const st2=await p.evaluate(()=>({lock:document.getElementById('rgo').getAttribute('aria-disabled'),ok:document.querySelector('#rqBox').innerText}));
await p.click('#rgo');await p.waitForTimeout(2500);
const rerr=await p.$eval('#rerr',e=>e.innerText).catch(()=>'');console.log('rerr:',rerr.replace(/\n/g,' | '));const res=await p.evaluate(()=>{const x=Object.values(S.mis).find(m=>m.recomendaciones);return x?x.codigo+' '+x.recomendaciones.aceptadas:'ninguna'});
const kv=await p.$eval('#drawer',d=>d.innerText.includes('Recomendaciones'));
console.log(v,JSON.stringify(st),'sin aceptar:',n0,'->',n1,'modal',open1,'| tras aceptar',JSON.stringify(st2),'| reserva',res,'confirmación muestra',kv,'| errores',errs.join('|')||'ninguno');
await p.screenshot({path:`shots/v-${v}-3.png`});await p.close()}
await b.close()})();
