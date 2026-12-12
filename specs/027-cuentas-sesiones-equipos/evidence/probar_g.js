/* G: correcciones. Adjuntos de 5 MB y su apertura, inventario automático del
 * equipo, ocupación por sesiones, llegada y salida por sesión, cierre por el
 * personal, reserva pendiente, cámara y precarga del Calendario. */
const { chromium } = require(process.env.PW);
const H = "http://127.0.0.1:8777", RES = H + "/reserva/index.html", EQ = H + "/equipo/index.html", CAL = H + "/calendario/index.html";
const R = []; const ok = (i, c, d) => { R.push({ i, c, d }); console.log(`${c ? "PASA " : "FALLA"} ${i.padEnd(44)} ${d}`) };
const w = ms => new Promise(r => setTimeout(r, ms)); const CL = "crai-demo-2026";
const pdf = (mb, nombre) => ({ name: nombre, mimeType: "application/pdf", buffer: Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(Math.round(mb * 1024 * 1024) - 9, 0x20)]) });
async function ingresar(p, correo) {
  await p.goto(RES + "#salir"); await w(1200);
  await p.goto(RES + "#ingresar"); await w(1500);
  await p.fill('#fusIngreso [name="correo"]', correo); await p.fill('#fusIngreso [name="clave"]', CL);
  await p.click('#fusIngreso button[type="submit"]'); await w(2500);
}
(async () => {
  const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const errs = []; const vigilar = (p, n) => p.on("pageerror", e => errs.push(n + ": " + String(e).slice(0, 160)));

  /* ---- 1. Pantalla del equipo en un navegador sin datos ---- */
  const c0 = await b.newContext(); const p0 = await c0.newPage(); vigilar(p0, "equipo");
  await p0.goto(EQ + "?pc=r-pc-05"); await w(9000);
  const boot = await p0.evaluate(() => ({ form: !!document.getElementById("eqForm"), id: document.getElementById("eqId")?.innerText.replace(/\n/g, " · "), marco: !!document.querySelector("iframe") }));
  ok("G-1 equipo sin abrir Reserva antes", boot.form && /PC-05/.test(boot.id) && !boot.marco, `${boot.id} · formulario listo · marco retirado: ${!boot.marco}`);
  await c0.close();

  /* ---- 2. Adjuntos de hasta 5 MB y su apertura ---- */
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const pg = await ctx.newPage(); vigilar(pg, "reserva");
  await pg.goto(RES + "#inicio"); await w(3500);
  await ingresar(pg, "valentina.gomez@demo.uao.edu.co");
  const llenar = async (p, eq) => {
    await p.goto(RES + "#reportar-equipo=" + eq); await w(3000);
    await p.check('input[name="xfalla"][value="hardware"]'); await p.fill("#xcX", "El monitor parpadea y se apaga.");
    await p.evaluate(() => { const s = xServEquipo(); if (s) document.getElementById("xcS").value = s });
    if (!(await p.inputValue("#xcN"))) await p.fill("#xcN", "Valentina Gómez Rojas");
    if (!(await p.inputValue("#xcM"))) await p.fill("#xcM", "valentina.gomez@demo.uao.edu.co");
    await p.check("#xcL");
  };
  await llenar(pg, "r-pc-07");
  await pg.setInputFiles("#xcA", pdf(6, "grande.pdf")); await pg.click("#xcGo"); await w(1500);
  const e6 = (await pg.evaluate(() => document.getElementById("xce")?.innerText || "")).trim();
  ok("G-2 adjunto de 6 MB rechazado", /supera 5 MB/.test(e6), `«${e6}»`);
  const antesKB = await pg.evaluate(() => Math.round(JSON.stringify(localStorage).length / 1024));
  await pg.setInputFiles("#xcA", pdf(4.5, "informe-falla.pdf")); await pg.click("#xcGo"); await w(3500);
  const rad = await pg.evaluate(() => document.querySelector(".okbox .code")?.textContent);
  ok("G-3 adjunto de 4,5 MB aceptado (antes: tope 3 MB)", /^CRAI-/.test(rad || ""), `radicado ${rad}`);
  await ingresar(pg, "laura.mendez@demo.uao.edu.co");
  await pg.goto(RES + "#caso-" + rad); await w(3500);
  const at = await pg.evaluate(async () => {
    const a = document.querySelector("a.att"); if (!a) return { no: true, html: document.querySelector("#app")?.innerText.slice(0, 200) };
    await new Promise(r => setTimeout(r, 800)); const href = a.getAttribute("href");
    const r = await fetch(href); const bl = await r.blob();
    return { texto: a.textContent, href: href.slice(0, 5), estado: r.status, tam: bl.size, tipo: bl.type };
  });
  ok("G-4 el adjunto se abre (antes: 404)", at.href === "blob:" && at.tam === Math.round(4.5 * 1024 * 1024), at.no ? "sin enlace: " + at.html : `«${at.texto}» · ${at.href} · ${(at.tam / 1048576).toFixed(2)} MB · ${at.tipo}`);
  const despuesKB = await pg.evaluate(() => Math.round(JSON.stringify(localStorage).length / 1024));
  ok("G-5 el archivo no ocupa localStorage", despuesKB - antesKB < 50, `localStorage: ${antesKB} KB antes, ${despuesKB} KB después; el adjunto pesa 4.608 KB`);

  /* ---- 3. Sesiones y reservas ---- */
  const real = new Date(), h = real.getHours();
  const plan = await pg.evaluate(async (h) => {
    const hoyR = new Date(); let base;
    if (h >= 8 && h <= 17) { localStorage.removeItem("crai-uso-desfase"); base = new Date(hoyR) }
    else { base = new Date(hoyR); base.setDate(base.getDate() + 1); base.setHours(10, 0, 0, 0); localStorage.setItem("crai-uso-desfase", String(base.getTime() - Date.now())) }
    const fecha = base.getFullYear() + "-" + String(base.getMonth() + 1).padStart(2, "0") + "-" + String(base.getDate()).padStart(2, "0");
    const m = base.getHours() * 60 + base.getMinutes(), a = Math.floor(m / 15) * 15;
    const libres = [];
    for (const x of CRAI_USO.monitoreo()) {
      if (x.equipo.estado !== "activo" || x.sesion) continue;
      const o = await S.db.doc("ocupacion/" + x.equipo.id + "__" + fecha).get(); const sl = o.exists ? o.data().slots || {} : {};
      if (keysRange(a - 30, a + 180).some(k => sl[k] && sl[k].rid)) continue;
      libres.push(x.equipo.id); if (libres.length === 3) break;
    }
    return { fecha, a, hoy: fecha === hoy(), X: libres[0], Y: libres[1], Z: libres[2] };
  }, h);
  if (!plan.Z) { console.log("sin equipos libres para la prueba", plan); process.exit(1) }
  const crear = (uid, code, rec, ini, fin, estado) => pg.evaluate(async ([uid, code, rec, fecha, ini, fin, estado]) => {
    await claim(rec, fecha, ini, fin, code, estado === "pendiente" ? "pendiente" : "reservado");
    await putItem(uid, code, { codigo: code, uid, recursoId: rec, fecha, ini, fin, personas: 1, estado, creada: new Date().toISOString(), datos: { nombre: "Prueba", motivo: "estudio" }, historial: [{ t: new Date().toISOString(), accion: "Reserva confirmada", por: "usuario" }] });
  }, [uid, code, rec, plan.fecha, ini, fin, estado]);
  await crear("demo-estudiante", "CR-PRUEBA-G1", plan.X, plan.a, plan.a + 120, "confirmada");
  await crear("demo-u01", "CR-PRUEBA-G2", plan.Y, plan.a, plan.a + 120, "pendiente");
  await w(600);   // Reserva guarda en el navegador con 150 ms de retraso
  const ini = await pg.evaluate(async (p) => {
    const v = await CRAI_USO.iniciar(p.X, "valentina.gomez@demo.uao.edu.co", "crai-demo-2026");
    const s = await CRAI_USO.iniciar(p.Y, "santiago.rodriguez@demo.uao.edu.co", "crai-demo-2026");
    const c = await CRAI_USO.iniciar(p.Z, "carlos.rios@demo.uao.edu.co", "crai-demo-2026");
    return { verr: v.error, cerr: c.error, v: v.ok && v.sesion.reserva, s: s.ok ? (s.sesion.reserva || "sin reserva") : s.error, c: c.ok && { fin: c.sesion.fin, id: c.sesion.id } };
  }, plan);
  ok("G-6 reserva pendiente no da el turno", ini.s === "sin reserva", `Santiago con reserva pendiente: ${ini.s}`);
  await pg.evaluate(() => CRAI_EQUIPOS.sincronizarReservas()); await w(800);
  const lleg = await pg.evaluate(async () => { const d = (await S.db.doc("reservas/demo-estudiante").get()).data().items["CR-PRUEBA-G1"]; return { e: d.estado, por: d.checkin && d.checkin.por, h: d.historial.map(x => x.accion) } });
  ok("G-7 la sesión registra la llegada", ini.v === "CR-PRUEBA-G1" && lleg.e === "en_curso" && lleg.por === "sesion-uso" && lleg.h.length === 2, `estado ${lleg.e} · historial: ${lleg.h.join(" → ")}`);
  const venc = await pg.evaluate(() => { const tol = cfg().toleranciaMin || 15; return allItems().filter(x => x.codigo === "CR-PRUEBA-G1" && x.estado === "confirmada" && !x.checkin).length });
  ok("G-8 ya no cuenta como inasistencia", venc === 0, "fuera de la lista de «Procesar inasistencias»");
  // ocupación de la sesión sin reserva (Carlos en Z)
  const occ = await pg.evaluate(async ([Z, fecha, a, fin]) => {
    const t = new Date(fin); const finMin = t.getHours() * 60 + t.getMinutes();
    let m = Math.ceil((new Date().getHours() * 60 + new Date().getMinutes() + 1) / 15) * 15; if (fecha !== hoy()) m = a + 15;
    const st = stBase(get("recursos", Z), fecha, m).st;
    let err = ""; try { await claim(Z, fecha, m, m + 15, "CR-PRUEBA-G3", "reservado"); err = "reservó" } catch (e) { err = e.message }
    let libre = ""; try { await claim(Z, fecha, finMin + 15, finMin + 30, "CR-PRUEBA-G4", "reservado"); libre = "reservó"; await release(Z, fecha, "CR-PRUEBA-G4") } catch (e) { libre = e.message }
    const o = (await S.db.doc("ocupacion/" + Z + "__" + fecha).get()); const s = o.exists ? o.data().slots || {} : {};
    return { st, err, libre, virtuales: Object.values(s).filter(x => x && /^uso-/.test(x.rid)).length, hm: String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0") };
  }, [plan.Z, plan.fecha, plan.a, ini.c.fin]);
  ok("G-9 equipo en uso se ve ocupado en Reserva", occ.st === "res", `franja ${occ.hm}: ${occ.st}`);
  ok("G-10 no se puede reservar encima de una sesión", /está en uso ahora/.test(occ.err), `«${occ.err}»`);
  ok("G-11 después de la sesión sí se puede", occ.libre === "reservó" && occ.virtuales === 0, `tras el fin: ${occ.libre} · franjas virtuales guardadas: ${occ.virtuales}`);

  /* ---- 4. El personal cierra la sesión desde el monitoreo ---- */
  const mp = await ctx.newPage(); vigilar(mp, "monitoreo");
  await ingresar(mp, "laura.mendez@demo.uao.edu.co");
  await mp.goto(RES + "#monitoreo-equipos"); await w(2500);
  await mp.click(`tr[data-eq="${plan.X}"] [data-fin-uso]`); await w(600);
  const dlg = await mp.evaluate(() => [...document.querySelectorAll("dialog[open] button, .modal button, [role=dialog] button")].map(b => b.textContent.trim()));
  await mp.locator("dialog[open] button, [role=dialog] button", { hasText: "Finalizar sesión" }).last().click(); await w(2500);
  const cerr = await mp.evaluate((X) => ({ s: CRAI_USO.estado(X).estado, motivo: CRAI_USO.estado(X).motivoCierre, fila: document.querySelector(`tr[data-eq="${X}"]`)?.children[5].innerText }), plan.X);
  ok("G-12 el personal finaliza la sesión", cerr.s === "finalizada" && cerr.motivo === "personal", `diálogo [${dlg.join(", ")}] · ${cerr.s} por ${cerr.motivo} · celda «${cerr.fila}»`);
  await mp.evaluate(() => CRAI_EQUIPOS.sincronizarReservas()); await w(800);
  const sal = await mp.evaluate(async ([X, fecha, a]) => {
    const d = (await S.db.doc("reservas/demo-estudiante").get()).data().items["CR-PRUEBA-G1"];
    const o = (await S.db.doc("ocupacion/" + X + "__" + fecha).get()).data().slots;
    const quedan = Object.entries(o).filter(([k, v]) => v && v.rid === "CR-PRUEBA-G1").map(([k]) => k);
    return { e: d.estado, por: d.checkout && d.checkout.por, h: d.historial.length, quedan };
  }, [plan.X, plan.fecha, plan.a]);
  ok("G-13 salida registrada y franjas liberadas", sal.e === "finalizada" && sal.por === "sesion-uso" && sal.h === 3 && (!plan.hoy || sal.quedan.length < 8),
    `estado ${sal.e} · ${sal.h} entradas de historial · franjas que conserva: ${sal.quedan.length} de 8${plan.hoy ? "" : " (otro día: no se liberan, igual que el registro manual)"}`);

  /* ---- 5. Cámara (dispositivo falso + lector simulado) ---- */
  const cc = await b.newContext({ permissions: ["camera"] });
  await cc.addInitScript(() => { window.BarcodeDetector = class { async detect() { return [{ rawValue: "115352" }] } } });
  const cp = await cc.newPage(); vigilar(cp, "camara");
  await cp.goto(RES + "#inicio"); await w(3000);
  await cp.goto(RES + "#reportar-equipo=r-pc-01"); await w(3000);
  const antes = await cp.evaluate(() => ({ v: !!document.querySelector("#xcf video") }));
  await cp.click("#fusCam"); await w(2500);
  const cam = await cp.evaluate(() => ({ bar: document.getElementById("xcBar").value, eq: document.getElementById("xcEq").value, msg: document.getElementById("xcBarMsg").textContent, video: !!document.querySelector("#xcf video") }));
  ok("G-14 cámara: lee el código y elige el equipo", !antes.v && cam.bar === "115352" && cam.eq === "r-pc-02" && !cam.video, `sin video antes de pulsar · leído ${cam.bar} → ${cam.eq} · «${cam.msg}» · cámara apagada: ${!cam.video}`);
  const cs = await b.newContext(); await cs.addInitScript(() => { delete window.BarcodeDetector });
  const sp = await cs.newPage(); await sp.goto(RES + "#inicio"); await w(2500); await sp.goto(RES + "#reportar-equipo=r-pc-01"); await w(3000);
  await sp.click("#fusCam"); await w(500);
  ok("G-15 sin lector en el navegador: lo dice", /no puede leer códigos/.test(await sp.textContent("#xcBarMsg")), `«${await sp.textContent("#xcBarMsg")}»`);

  /* ---- 6. Precarga del formulario del Calendario ---- */
  const kp = await ctx.newPage(); vigilar(kp, "calendario");
  await kp.goto(CAL + "#inicio"); await w(2500);
  await kp.evaluate(() => { savePriv({ ...PRIV, asistenteOmitido: true }); return CRAI_CUENTAS.ingresar("valentina.gomez@demo.uao.edu.co", "crai-demo-2026") }); await w(500);
  await kp.goto(CAL + "#reservar-de-cero-a-codigo"); await kp.reload(); await w(2500);
  await kp.click('[data-act="res-dia"].disp'); await w(800);
  await kp.click('[data-act="res-hora"]'); await w(800);
  if (!(await kp.$('form[data-form="reservar"]'))) { const sig = kp.locator("button", { hasText: /Siguiente|Continuar|Confirmar/ }).first(); if (await sig.count()) { await sig.click(); await w(800) } }
  const pre = await kp.evaluate(() => { const f = document.querySelector('form[data-form="reservar"]'); return f ? { n: f.nombre.value, m: f.email.value } : null });
  ok("G-16 el Calendario precarga nombre y correo", pre && pre.n === "Valentina Gómez Rojas" && pre.m === "valentina.gomez@demo.uao.edu.co", pre ? `${pre.n} · ${pre.m}` : "no apareció el formulario");

  /* ---- 7. Reiniciar datos borra también los adjuntos ---- */
  await pg.evaluate(() => { localStorage.removeItem("crai-prototipo-unificado-db") }); await pg.reload(); await w(3500);
  const n = await pg.evaluate(() => new Promise(ok => { const r = indexedDB.open("crai-adjuntos"); r.onsuccess = () => { const q = r.result.transaction("archivos").objectStore("archivos").count(); q.onsuccess = () => ok(q.result) } }));
  ok("G-17 «Reiniciar datos» borra los adjuntos", n === 0, `${n} archivos en IndexedDB tras reiniciar`);

  await pg.evaluate(() => localStorage.removeItem("crai-uso-desfase"));
  ok("G sin errores de página", !errs.length, errs.slice(0, 4).join(" | ") || "0 errores");
  await b.close(); const p = R.filter(x => x.c).length; console.log(`\n==== ${p} de ${R.length} pasan ====`);
})();
