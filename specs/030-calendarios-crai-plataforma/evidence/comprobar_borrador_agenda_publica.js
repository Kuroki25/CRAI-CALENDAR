/* Demostración (2026-12-13): una capacitación en borrador no aparece en la agenda pública del Calendario.
 * Prototipo local servido en 127.0.0.1:8777. Uso: PW=<ruta a playwright> node comprobar_borrador_agenda_publica.js
 * Usa el Chrome instalado (channel "chrome"). Datos ficticios rotulados [PRUEBA]; se borran al terminar. */
const { chromium } = require(process.env.PW);
const CAL = "http://127.0.0.1:8777/calendario/index.html";
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ channel: "chrome" }); const ctx = await b.newContext(); const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(String(e).slice(0, 150)));
  await p.goto(CAL); await w(3500);
  const r = await p.evaluate(async () => {
    const OFF = 5*3600e3, DIA = 864e5, key = new Date(Date.now()-OFF).toISOString().slice(0,10);
    const d0 = Date.parse(key+"T00:00:00Z")+OFF, at = (d,h) => d0+d*DIA+h*3600e3;
    const base = { descripcion:"", facilitador:"Facilitador Ficticio", espacioId:"", lugar:"Sala", enlace:"", listaEspera:true, inscripcionHasta:null, publico:"", constancia:true, creadoEn:Date.now(), codigo:"PRUEBA", modalidad:"presencial", areaId:"", cupo:5 };
    await store.set("capacitaciones","cap-demo-pub",{...base,titulo:"[PRUEBA] PUBLICADA VISIBLE",inicio:at(2,10),fin:at(2,11),estado:"publicada"});
    await store.set("capacitaciones","cap-demo-bor",{...base,titulo:"[PRUEBA] BORRADOR NO VISIBLE",inicio:at(2,14),fin:at(2,15),estado:"borrador"});
    return { modo: typeof store };
  });
  await w(800);
  const pub = await ctx.newPage(); pub.on("pageerror", e => errs.push(String(e).slice(0,150)));
  await pub.goto(CAL + "#calendario-publico"); await w(4000);
  const t = await pub.evaluate(() => document.body.innerText);
  console.log("publicada visible:", t.includes("PUBLICADA VISIBLE"), "| borrador visible:", t.includes("BORRADOR NO VISIBLE"));
  const lista = await pub.evaluate(() => (typeof eventosPublicos==="function") ? eventosPublicos(null,60).map(o=>o.titulo+" ["+(o.estado||o.origen)+"]").filter(x=>x.includes("PRUEBA")) : "sin función");
  console.log("eventosPublicos:", JSON.stringify(lista));
  await pub.screenshot({ path: (process.env.OUT || ".") + "/agenda-publica.png", fullPage: true });
  await p.evaluate(async () => { await store.del("capacitaciones","cap-demo-pub"); await store.del("capacitaciones","cap-demo-bor"); });
  console.log("errores de página:", errs.length ? errs : "ninguno"); await b.close();
})();
