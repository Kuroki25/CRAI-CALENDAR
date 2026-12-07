const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.route(/^https?:/,r=>r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const d=document.createElement('dialog');d.className='fr';d.innerHTML='<div class="fr-ef"><button class="btn fr-send">Siguiente</button></div>';document.body.appendChild(d);d.showModal();const s=getComputedStyle(d.querySelector('.fr-send'));return [s.backgroundColor,s.color]});
console.log(r);await b.close()})();
