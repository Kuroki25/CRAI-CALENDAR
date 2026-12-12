const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('http://localhost:8765/index.html#inicio');await p.waitForTimeout(6000);
console.log(await p.evaluate(()=>({enc:!!get('encuestas','enc-fin-reserva'),mod:!!window.CRAI_FIN_RESERVA,tab:TABS.some(t=>t[0]==='xevalres'),evalAbierta:!!document.querySelector('#frEval[open]')})),errs.join('|')||'sin errores');await b.close()})();
