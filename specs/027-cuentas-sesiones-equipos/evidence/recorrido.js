const { chromium } = require(process.env.PW); const path = require("path");
const H = "http://127.0.0.1:8777", RES = H + "/reserva/index.html", EQ = H + "/equipo/index.html";
const OUT = process.env.OUT || "./recorrido-computadores/img/";   // carpeta de salida de las capturas
const w = ms => new Promise(r => setTimeout(r, ms)); const CL = "crai-demo-2026"; const caps = [];
let n = 0; async function foto(p, id, opts = {}) { n++; const f = String(n).padStart(2, "0") + "-" + id + ".png"; await p.screenshot({ path: OUT + f, ...opts }); caps.push(f); console.log("foto", f) }
async function eqLogin(p, u, c) { await p.fill('#eqForm [name="u"]', u); await p.fill('#eqForm [name="c"]', c); await p.click('#eqForm button[type="submit"]'); await w(2200) }
async function webLogin(p, correo) { await p.goto(RES + "#salir"); await w(1200); await p.goto(RES + "#ingresar"); await w(1500);
  await p.fill('#fusIngreso [name="correo"]', correo); await p.fill('#fusIngreso [name="clave"]', CL); await p.click('#fusIngreso button[type="submit"]'); await w(2500) }
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 860 } });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.goto(RES + "#inicio"); await w(3500);
  const ac = p.locator("button", { hasText: "Aceptar todas" }); if (await ac.count()) { await ac.first().click(); await w(500) }
  await p.goto(H + "/"); await w(800); await foto(p, "portada", { fullPage: false });
  // D: pantalla de acceso
  await p.goto(EQ + "?pc=r-pc-01"); await w(2000); await foto(p, "acceso");
  await eqLogin(p, "santiago.rodriguez@demo.uao.edu.co", "mala"); await foto(p, "clave-incorrecta");
  await eqLogin(p, "santiago.rodriguez@demo.uao.edu.co", CL); await foto(p, "sesion-iniciada");
  // C: renovación
  await p.evaluate(() => { const s = CRAI_USO.estado(CRAI_EQUIPO_SIM.id); localStorage.setItem("crai-uso-desfase", String(s.fin - Date.now() - 8 * 60e3)) }); await w(6500);
  await foto(p, "puede-renovar");
  await p.click("#bRenovar"); await w(1500); await foto(p, "renovada");
  await p.click(".eq-controles summary"); await p.check("#simSinRed"); await w(2000); await foto(p, "sin-conexion", { fullPage: true });
  await p.uncheck("#simSinRed"); await w(5500);
  // una sesión por persona y por equipo
  const p2 = await ctx.newPage(); await p2.goto(EQ + "?pc=r-pc-02"); await w(2000);
  await eqLogin(p2, "santiago.rodriguez@demo.uao.edu.co", CL); await foto(p2, "una-sesion-por-persona");
  await p2.close();
  // vencimiento
  await p.evaluate(() => { const s = CRAI_USO.estado(CRAI_EQUIPO_SIM.id); const off = +localStorage.getItem("crai-uso-desfase"); localStorage.setItem("crai-uso-desfase", String(off + (s.fin - CRAI_USO.ahora()) + 30e3)) });
  await w(6500); await foto(p, "sesion-terminada");
  await p.evaluate(() => localStorage.removeItem("crai-uso-desfase"));
  // reserva de Valentina en PC-05 para ahora
  const r = await ctx.newPage(); r.on("pageerror", e => errs.push(String(e))); await r.goto(RES + "#inicio"); await w(3500);
  const code = await r.evaluate(async () => {
    const a = Math.ceil(nowMin() / 15) * 15, f = hoy(), code = "CR-" + f.slice(2).replace(/-/g, "") + "-DEMO5";
    await claim("r-pc-05", f, a, a + 60, code, "reservado");
    await putItem("demo-estudiante", code, { codigo: code, uid: "demo-estudiante", recursoId: "r-pc-05", fecha: f, ini: a, fin: a + 60, personas: 1, estado: "confirmada", creada: new Date().toISOString(), datos: { nombre: "Valentina Gómez Rojas", motivo: "Estudio" }, historial: [{ t: new Date().toISOString(), accion: "Reserva confirmada", por: "usuario" }] });
    return code;
  }); await w(800);
  const p5 = await ctx.newPage(); await p5.goto(EQ + "?pc=r-pc-05"); await w(2000);
  await eqLogin(p5, "valentina.gomez@demo.uao.edu.co", CL); await foto(p5, "sesion-con-reserva");
  // Carlos sin reserva en PC-03
  const p3 = await ctx.newPage(); await p3.goto(EQ + "?pc=r-pc-03"); await w(2000); await eqLogin(p3, "carlos.rios@demo.uao.edu.co", CL);
  // reporte de fallo desde la sesión de Valentina (sin cuenta web abierta)
  await p5.click("#bFallo"); await w(500);
  const pages = ctx.pages(); const rf = pages[pages.length - 1]; await w(4000);
  await foto(rf, "reporte-precargado", { fullPage: true });
  await rf.check('input[name="xfalla"][value="hardware"]'); await rf.fill("#xcX", "La pantalla parpadea y se apaga sola.");
  await rf.evaluate(() => { const s = xServEquipo(); if (s) document.getElementById("xcS").value = s }); await rf.check("#xcL");
  await rf.setInputFiles("#xcA", path.resolve("falso.png")); await rf.click("#xcGo"); await w(1500);
  await rf.evaluate(() => document.getElementById("xce")?.scrollIntoView({ block: "center" })); await foto(rf, "adjunto-falso");
  await rf.setInputFiles("#xcA", path.resolve("foto-prueba.png"));
  await rf.fill("#xcBar", "115352"); await rf.press("#xcBar", "Tab"); await rf.selectOption("#xcEq", "r-pc-05"); await w(300);
  await rf.evaluate(() => document.getElementById("xcBar").scrollIntoView({ block: "center" })); await foto(rf, "codigo-de-otro-equipo");
  await rf.fill("#xcBar", ""); await rf.click("#xcGo"); await w(3500);
  const rad = await rf.evaluate(() => document.querySelector(".okbox .code")?.textContent);
  await rf.evaluate(() => window.scrollTo(0, 0)); await foto(rf, "radicado");
  // anónimo sin sesión
  await rf.goto(RES + "#reportar-equipo=r-pc-02"); await w(3500);
  await rf.check('input[name="xident"][value="no"]'); await w(300);
  await rf.evaluate(() => document.getElementById("xanon").scrollIntoView({ block: "center" })); await foto(rf, "anonimo-aviso");
  await rf.check('input[name="xfalla"][value="software"]'); await rf.fill("#xcX", "No abre el navegador.");
  await rf.evaluate(() => { const s = xServEquipo(); if (s) document.getElementById("xcS").value = s });
  await rf.click("#xcGo"); await w(3500); await rf.evaluate(() => window.scrollTo(0, 0)); await foto(rf, "anonimo-confirmacion");
  // Reserva: el equipo en uso aparece ocupado
  await webLogin(r, "santiago.rodriguez@demo.uao.edu.co");
  await r.goto(RES + "#inicio"); await w(2500);
  await r.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close())); await w(300);
  await r.selectOption('#app select >> nth=0', { label: "Computadores" }); await w(300);
  await r.click("text=Buscar espacios disponibles"); await w(2500);
  await r.locator("text=/Ver \\d+ computadores/").first().click(); await w(1800);
  await r.click("text=Mostrar solo espacios disponibles"); await w(1500);
  await r.evaluate(() => { const t = [...document.querySelectorAll(".u-tile")][0]; t && t.scrollIntoView({ block: "center" }) }); await foto(r, "reserva-equipos-ocupados");
  // personal
  await webLogin(r, "laura.mendez@demo.uao.edu.co");
  await r.evaluate(() => { const a = JSON.parse(localStorage.getItem("crai-uso-agentes") || "{}"); a["r-pc-07"] = { ultimoLatido: CRAI_USO.ahora() - 5 * 60e3, agente: "simulador-web" }; localStorage.setItem("crai-uso-agentes", JSON.stringify(a)) });
  await r.goto(RES + "#monitoreo-equipos"); await w(3000); await foto(r, "monitoreo");
  await r.evaluate(() => document.querySelector('tr[data-eq="r-pc-07"]').scrollIntoView({ block: "center" })); await foto(r, "monitoreo-sin-conexion");
  await r.click('tr[data-eq="r-pc-03"] [data-fin-uso]'); await w(700); await foto(r, "finalizar-sesion-personal");
  await r.locator("dialog[open] button, [role=dialog] button", { hasText: "Finalizar sesión" }).last().click(); await w(2500);
  await foto(p3, "pantalla-tras-cierre-personal");
  await r.evaluate(() => CRAI_EQUIPOS.sincronizarReservas()); await w(1000);
  await r.goto(RES + "#admin"); await w(2500); await r.click(".side >> text=Reservas y asistencia"); await w(1500);
  await r.fill("#rQ", code); await r.press("#rQ", "Enter").catch(() => {}); await w(1500); await foto(r, "reserva-en-uso");
  await r.goto(RES + "#caso-" + rad); await w(3500); await foto(r, "caso-con-adjunto");
  // móvil
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const mp = await m.newPage();
  await mp.goto(EQ + "?pc=r-pc-09"); await w(7000); await foto(mp, "movil-acceso");
  console.log("radicado", rad, "codigo", code, "errores", errs.length, errs.slice(0, 2));
  require("fs").writeFileSync("recorrido-lista.json", JSON.stringify(caps));
  await b.close();
})();
