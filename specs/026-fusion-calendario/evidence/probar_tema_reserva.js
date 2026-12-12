const {chromium,devices}=require(process.env.PW);
const B="http://127.0.0.1:8777", R=[];
const ok=(i,c,d)=>{R.push(c);console.log(`${c?"PASA ":"FALLA"} ${i.padEnd(30)} ${d}`)};
(async()=>{const b=await chromium.launch();const p=await b.newContext({viewport:{width:1366,height:900}}).then(c=>c.newPage());
const errs=[]; p.on("pageerror",e=>errs.push(String(e).slice(0,110)));
await p.goto(B+"/reserva/index.html",{waitUntil:"domcontentloaded"}); await p.waitForTimeout(2600);
const g=await p.evaluate(()=>{const b=document.querySelector(".fus-tema-flota");
  const q=b&&b.getBoundingClientRect(); const n=document.querySelector("#nav"), r=document.querySelector(".qres");
  return {hay:!!b, visible:!!(q&&q.width>0), txt:b?b.textContent.trim():null, pos:b?getComputedStyle(b).position:null,
    dentro:q?q.right<=innerWidth&&q.bottom<=innerHeight:false,
    cabUnaFila: n&&r?Math.abs(n.getBoundingClientRect().top-r.getBoundingClientRect().top)<20:null};});
ok("F1 boton flotante", g.hay&&g.visible&&g.pos==="fixed", `«${g.txt}» · position:${g.pos} · dentro de la ventana:${g.dentro}`);
ok("F2 cabecera intacta", g.cabUnaFila===true, g.cabUnaFila?"«Reservar espacio» sigue en la primera fila":"SE PARTIO");
// cambia y persiste
const l0=await p.evaluate(()=>getComputedStyle(document.body).backgroundColor);
await p.click(".fus-tema-flota"); await p.waitForTimeout(700);
const d1=await p.evaluate(()=>({bg:getComputedStyle(document.body).backgroundColor,t:document.documentElement.dataset.theme,
  txt:document.querySelector(".fus-tema-flota").textContent.trim()}));
ok("F3 cambia el tema", l0!==d1.bg&&d1.t==="dark", `${l0} -> ${d1.bg} · rotulo «${d1.txt}»`);
await p.reload({waitUntil:"domcontentloaded"}); await p.waitForTimeout(2600);
ok("F4 persiste", await p.evaluate(()=>document.documentElement.dataset.theme==="dark"), "tras recargar sigue oscuro");
// viaja a las otras dos
for(const [n,u] of [["Calendario",B+"/calendario/index.html#reservar-de-cero-a-codigo"],["portada",B+"/"]]){
  await p.goto(u,{waitUntil:"domcontentloaded"}); await p.waitForTimeout(2300);
  const t=await p.evaluate(()=>document.documentElement.dataset.theme||"(sistema)");
  ok("F5 llega a "+n, t==="dark", `abre en ${t}`);
}
// en cada ruta de Reserva
await p.goto(B+"/reserva/index.html#asesorias",{waitUntil:"domcontentloaded"}); await p.waitForTimeout(2600);
const rutas=[];
for(const h of ["#inicio","#mis-reservas","#asesorias","#admin"]){
  await p.evaluate(x=>{location.hash=x},h); await p.waitForTimeout(800);
  rutas.push(h+":"+(await p.evaluate(()=>!!document.querySelector(".fus-tema-flota"))?"si":"NO"));
}
ok("F6 presente en toda ruta", rutas.every(x=>x.endsWith("si")), rutas.join(" "));
await p.screenshot({path:"./fus/f-reserva-flotante.png"});
ok("F7 sin errores", errs.length===0, errs.length?errs[0]:"ninguno");
// movil
const pm=await (await b.newContext({...devices["iPhone 13"]})).newPage();
await pm.goto(B+"/reserva/index.html#asesorias",{waitUntil:"domcontentloaded"}); await pm.waitForTimeout(2600);
const m=await pm.evaluate(()=>{const b=document.querySelector(".fus-tema-flota");const q=b&&b.getBoundingClientRect();
  return {hay:!!b,dentro:q?q.right<=innerWidth+1&&q.bottom<=innerHeight+1:false,
    ov:document.documentElement.scrollWidth-document.documentElement.clientWidth};});
ok("F8 movil 390px", m.hay&&m.dentro&&m.ov<=0, `visible:${m.hay} dentro:${m.dentro} exceso:${m.ov}px`);
await pm.screenshot({path:"./fus/f-movil-flotante.png"});
await b.close();
const n=R.filter(Boolean).length; console.log(`\n==== ${n} de ${R.length} pasan ====`);
process.exit(n===R.length?0:1);})();
