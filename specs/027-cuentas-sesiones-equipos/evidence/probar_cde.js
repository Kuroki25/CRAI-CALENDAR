/* C, D, E: sesión de uso, temporizador, renovación, monitoreo y reporte de fallo. */
const { chromium } = require(process.env.PW); const path = require("path");
const H = "http://127.0.0.1:8777"; const RES = H + "/reserva/index.html", EQ = H + "/equipo/index.html";
const R = []; const ok = (i, c, d) => { R.push({ i, c, d }); console.log(`${c ? "PASA " : "FALLA"} ${i.padEnd(40)} ${d}`) };
const w = ms => new Promise(r => setTimeout(r, ms)); const CL = "crai-demo-2026";
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const pg = await ctx.newPage(); const errs = []; pg.on("pageerror", e => errs.push(String(e).slice(0, 160)));
  await pg.goto(RES + "#inicio"); await w(3500);                // crea la base de Reserva
  await pg.goto(EQ); await w(1500);
  // Reloj del servidor simulado: hoy a las 10:00. Elegir equipo libre de 10:00 a 13:00.
  const eq = await pg.evaluate(() => {
    const d = new Date(); d.setHours(10, 0, 0, 0); localStorage.setItem("crai-uso-desfase", String(d.getTime() - Date.now()));
    const f = CRAI_USO.monitoreo().filter(x => x.equipo.estado === "activo" && !x.reservasHoy.some(r => r.ini < 780 && r.fin > 600));
    return { a: f[0].equipo.id, b: f[1].equipo.id, c: f[2].equipo.id, codA: f[0].equipo.codigo, barB: f[1].equipo.codigoBarras };
  });
  await pg.goto(EQ + "?pc=" + eq.a); await w(1500);
  const ini = await pg.evaluate(() => ({ id: document.getElementById("eqId").innerText, sim: /No bloquea el computador/.test(document.body.innerText), form: !!document.getElementById("eqForm") }));
  ok("D-1 pantalla de acceso del equipo", ini.form && /Código de barras/.test(ini.id), ini.id.replace(/\n/g, " · "));
  ok("D-2 simulador rotulado (no bloquea SO)", ini.sim, "banner «SIMULADOR · No bloquea el computador»");
  const login = async (p, u, c) => { await p.fill('#eqForm [name="u"]', u); await p.fill('#eqForm [name="c"]', c); await p.click('#eqForm button[type="submit"]'); await w(2200) };
  await login(pg, "valentina.gomez@demo.uao.edu.co", "mala");
  const e1 = await pg.textContent("#eqForm .eq-err");
  ok("C-1 credenciales incorrectas", /incorrectos/.test(e1), `«${e1}»`);
  await login(pg, "valentina.gomez@demo.uao.edu.co", CL);
  const s1 = await pg.evaluate(() => ({ h: document.querySelector(".eq-caja h1")?.textContent, rest: document.getElementById("tRest")?.textContent, fin: document.getElementById("tFin")?.textContent, ses: CRAI_USO.estado(CRAI_EQUIPO_SIM.id), url: location.href, ren: document.getElementById("bRenovar")?.hidden }));
  ok("C-2 inicia sesión y temporizador", s1.ses && s1.ses.estado === "activa" && s1.fin === "11:00", `«${s1.h}» · restante ${s1.rest} · fin ${s1.fin} · «Renovar» oculto: ${s1.ren}`);
  ok("C-3 contraseña fuera de URL y almacén", !/crai-demo-2026/.test(s1.url) && !(await pg.evaluate(() => JSON.stringify(localStorage).includes("crai-demo-2026"))), "ni en la URL ni en localStorage");
  await pg.reload(); await w(2500);
  const s2 = await pg.evaluate(() => ({ fin: document.getElementById("tFin")?.textContent, rest: document.getElementById("tRest")?.textContent }));
  ok("C-4 recargar conserva el tiempo", s2.fin === "11:00" && /^(59|60):/.test(s2.rest || ""), `tras recargar: fin ${s2.fin} · restante ${s2.rest}`);

  // Sesiones incompatibles y concurrencia
  const inc = await pg.evaluate(async (e) => {
    const a = await CRAI_USO.iniciar(e.a, "santiago.rodriguez@demo.uao.edu.co", "crai-demo-2026");
    const b2 = await CRAI_USO.iniciar(e.b, "valentina.gomez@demo.uao.edu.co", "crai-demo-2026");
    return { a: a.error, b: b2.error };
  }, eq);
  ok("C-5 equipo ocupado: segunda sesión rechazada", /ya tiene una sesión/.test(inc.a), `«${inc.a}»`);
  ok("C-6 una sola sesión por persona", /Ya tienes una sesión activa/.test(inc.b), `«${inc.b}»`);
  const p2 = await ctx.newPage(); await p2.goto(EQ + "?pc=" + eq.c); await w(1200);
  const [x1, x2] = await Promise.all([
    pg.evaluate(e => CRAI_USO.iniciar(e.c, "santiago.rodriguez@demo.uao.edu.co", "crai-demo-2026"), eq),
    p2.evaluate(e => CRAI_USO.iniciar(e.c, "laura.mendez@demo.uao.edu.co", "crai-demo-2026"), eq),
  ]);
  ok("C-7 dos pestañas a la vez, mismo equipo", [x1, x2].filter(x => x.ok).length === 1, `pestaña 1: ${x1.ok ? "inició" : x1.error} · pestaña 2: ${x2.ok ? "inició" : x2.error}`);
  await p2.close();

  // Renovación
  const rv = await pg.evaluate(async () => {
    const s = CRAI_USO.estado(CRAI_EQUIPO_SIM.id); const pronto = await CRAI_USO.renovar(s.id);
    const off = +localStorage.getItem("crai-uso-desfase"); localStorage.setItem("crai-uso-desfase", String(off + (s.fin - CRAI_USO.ahora()) - 5 * 60e3));
    const ok1 = await CRAI_USO.renovar(s.id);
    return { pronto: pronto.error, ok: ok1.ok, fin: ok1.sesion && CRAI_USO.hora(ok1.sesion.fin), id: s.id };
  });
  ok("C-8 renovar antes del umbral: rechazada", /Aún no es momento/.test(rv.pronto), `«${rv.pronto}»`);
  ok("C-9 renovación aprobada", rv.ok && rv.fin === "11:30", `nuevo fin ${rv.fin}`);
  await w(6000);
  const tFin = await pg.textContent("#tFin");
  ok("C-10 interfaz actualiza la hora de fin", tFin === "11:30", `pantalla: termina a las ${tFin}`);
  // Reserva posterior de otra persona en 11:30–12:00
  const rp = await pg.evaluate(async (e) => {
    const db = JSON.parse(localStorage.getItem("crai-prototipo-unificado-db")); const hoy = (() => { const d = new Date(CRAI_USO.ahora()); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") })();
    const k = "reservas/demo-u02"; db[k] = db[k] || { items: {} }; db[k].items["CR-PRUEBA-1"] = { codigo: "CR-PRUEBA-1", uid: "demo-u02", recursoId: e.a, fecha: hoy, ini: 690, fin: 750, estado: "confirmada" };
    localStorage.setItem("crai-prototipo-unificado-db", JSON.stringify(db));
    const s = CRAI_USO.estado(e.a); const off = +localStorage.getItem("crai-uso-desfase"); localStorage.setItem("crai-uso-desfase", String(off + (s.fin - CRAI_USO.ahora()) - 5 * 60e3));
    const r = await CRAI_USO.renovar(s.id); return r.error;
  }, eq);
  ok("C-11 renovación rechazada por reserva posterior", /reservado por otra persona a las 11:30/.test(rp), `«${rp}»`);
  // Pérdida y recuperación de conexión
  await pg.click(".eq-controles summary"); await pg.check("#simSinRed"); await w(1500);
  const off1 = await pg.evaluate(() => ({ m: document.getElementById("eqMsg").textContent, fin: document.getElementById("tFin").textContent, rest: document.getElementById("tRest").textContent }));
  await w(2200);
  const restDespues = await pg.textContent("#tRest");
  ok("C-13 sin conexión: el tiempo sigue, fin fijo", /Sin conexión/.test(off1.m) && off1.fin === "11:30" && restDespues !== off1.rest, `«${off1.m.slice(0, 60)}…» · ${off1.rest} → ${restDespues}`);
  await pg.uncheck("#simSinRed"); await w(6000);
  const rec = await pg.evaluate(() => ({ fin: document.getElementById("tFin")?.textContent, con: CRAI_USO.conexion(CRAI_EQUIPO_SIM.id).texto }));
  ok("C-14 reconexión recupera el estado real", rec.fin === "11:30" && rec.con === "En línea", `fin ${rec.fin} · agente ${rec.con}`);

  // Monitoreo (Laura)
  const mp = await ctx.newPage(); mp.on("pageerror", e => errs.push(String(e).slice(0, 160)));
  await mp.goto(RES + "#ingresar"); await w(1500);
  await mp.fill('#fusIngreso [name="correo"]', "laura.mendez@demo.uao.edu.co"); await mp.fill('#fusIngreso [name="clave"]', CL); await mp.click('#fusIngreso button[type="submit"]'); await w(2500);
  // un equipo con latido viejo: debe salir «Sin conexión», no «Libre»
  await mp.evaluate((e) => { const a = JSON.parse(localStorage.getItem("crai-uso-agentes") || "{}"); a[e.b] = { ultimoLatido: CRAI_USO.ahora() - 10 * 60e3, agente: "simulador-web" }; localStorage.setItem("crai-uso-agentes", JSON.stringify(a)) }, eq);
  await mp.goto(RES + "#monitoreo-equipos"); await w(2500);
  const mon = await mp.evaluate((e) => {
    const fila = id => { const t = document.querySelector(`tr[data-eq="${id}"]`); return t ? [...t.children].map(x => x.innerText.replace(/\n/g, " ")) : null };
    return { n: document.querySelectorAll("tbody tr").length, a: fila(e.a), b: fila(e.b), h1: document.querySelector("h1")?.textContent };
  }, eq);
  ok("C-15 monitoreo administrativo", mon.n === 40 && mon.a && /En uso/.test(mon.a[2]) && /Valentina/.test(mon.a[5]), `${mon.n} equipos · ${mon.a && mon.a.slice(0, 6).join(" | ")}`);
  ok("C-16 sin conexión ≠ libre", mon.b && /Sin conexión/.test(mon.b[2]) && /Sin conexión/.test(mon.b[4]), mon.b && mon.b.slice(0, 5).join(" | "));

  // Reporte de fallo desde la sesión (sin cuenta web abierta en la pestaña del equipo)
  await mp.goto(RES + "#salir"); await w(1500);
  const sid = await pg.evaluate(() => CRAI_USO.estado(CRAI_EQUIPO_SIM.id).id);
  const rp1 = await ctx.newPage(); rp1.on("pageerror", e => errs.push(String(e).slice(0, 160)));
  await rp1.goto(RES + "#reportar-equipo=" + eq.a + "&s=" + sid); await w(3000);
  const pre = await rp1.evaluate(() => ({ h: location.hash, eq: document.getElementById("xcEq")?.value, k: document.getElementById("xcK")?.value, n: document.getElementById("xcN")?.value, m: document.getElementById("xcM")?.value, nota: [...document.querySelectorAll("#xcf .note")].map(x => x.textContent).join(" "), cam: !!document.getElementById("fusCam") }));
  ok("E-1 precarga desde el equipo", pre.h === "#solicitud" && pre.eq === eq.a && pre.k === "mantenimiento" && pre.n === "Valentina Gómez Rojas" && pre.m === "valentina.gomez@demo.uao.edu.co", `equipo ${pre.eq} · tipo ${pre.k} · ${pre.n} · ${pre.m}`);
  ok("E-2 cámara solo a demanda", pre.cam && !(await rp1.evaluate(() => !!document.querySelector("#xcf video"))), "botón «Escanear con la cámara» presente; sin video ni permiso hasta pulsarlo");
  // Adjunto falso
  await rp1.check('input[name="xfalla"][value="software"]'); await rp1.fill("#xcX", "La pantalla se congela al abrir el navegador.");
  await rp1.selectOption("#xcS", { index: 1 }).catch(() => {}); await rp1.evaluate(() => { const s = xServEquipo(); if (s) document.getElementById("xcS").value = s });
  await rp1.check("#xcL");
  await rp1.setInputFiles("#xcA", path.resolve("falso.png")); await rp1.click("#xcGo"); await w(1500);
  const adj = await rp1.evaluate(() => document.getElementById("xce")?.innerText || "");
  ok("E-3 adjunto con tipo real falso: rechazado", /no es realmente/.test(adj), `«${adj.trim()}»`);
  await rp1.setInputFiles("#xcA", path.resolve("foto-prueba.png"));
  // Contradicción equipo / código
  await rp1.fill("#xcBar", eq.barB); await rp1.press("#xcBar", "Tab"); await rp1.selectOption("#xcEq", eq.a); await w(200);
  const aviso = await rp1.textContent("#xcBarMsg"); await rp1.click("#xcGo"); await w(1500);
  const con = await rp1.evaluate(() => document.getElementById("xce")?.innerText || "");
  ok("E-4 contradicción equipo/código detectada", /pero elegiste/.test(con) && /Ojo/.test(aviso), `al cambiar: «${aviso}» · al enviar: «${con.trim()}»`);
  await rp1.fill("#xcBar", ""); await rp1.click("#xcGo"); await w(3000);
  const rad = await rp1.evaluate(() => ({ r: document.querySelector(".okbox .code")?.textContent, txt: document.querySelector("#app")?.innerText || "" }));
  ok("E-5 reporte identificado con radicado", /^CRAI-\d{4}-\d{5}$/.test(rad.r || ""), `radicado ${rad.r}`);
  const vinc = await rp1.evaluate((r) => { const db = JSON.parse(localStorage.getItem("crai-prototipo-unificado-db")); const c = db["casos/demo-estudiante"]?.items?.[r]; const s = Object.values(JSON.parse(localStorage.getItem("crai-uso-sesiones")).sesiones).find(x => (x.fallos || []).some(f => f.radicado === r)); return { c: c && { n: c.nombre, ses: c.sesionUso && c.sesionUso.id, eq: c.equipo && c.equipo.recursoId }, s: !!s } }, rad.r);
  ok("E-6 vinculado a sesión y cuenta", vinc.c && vinc.c.ses === sid && vinc.s, `caso en casos/demo-estudiante · sesión ${vinc.c && vinc.c.ses} · equipo ${vinc.c && vinc.c.eq}`);
  const est = await rp1.evaluate(e => JSON.parse(localStorage.getItem("crai-prototipo-unificado-db"))["recursos/" + e.a].estado, eq);
  ok("E-7 el reporte no retira el equipo", est === "activo", `estado del equipo tras el reporte: ${est}`);

  // Reporte anónimo sin sesión (flujo restringido)
  const rp2 = await ctx.newPage(); rp2.on("pageerror", e => errs.push(String(e).slice(0, 160)));
  await rp2.goto(RES + "#reportar-equipo=" + eq.c); await w(3000);
  await rp2.check('input[name="xident"][value="no"]'); await rp2.check('input[name="xfalla"][value="hardware"]');
  await rp2.fill("#xcX", "El teclado no responde en varias teclas."); await rp2.evaluate(() => { const s = xServEquipo(); if (s) document.getElementById("xcS").value = s });
  await rp2.click("#xcGo"); await rp2.click("#xcGo").catch(() => {}); await w(3000);
  const an = await rp2.evaluate(() => ({ r: document.querySelector(".okbox .code")?.textContent, nota: document.querySelector("#app")?.innerText.includes("Guarda este número"), db: (() => { const db = JSON.parse(localStorage.getItem("crai-prototipo-unificado-db")); return Object.entries(db["casos/publico-equipos"]?.items || {}).map(([k, c]) => ({ k, n: c.nombre, m: c.correo, a: c.anonimo })) })() }));
  ok("E-8 reporte anónimo sin cuenta", /^CRAI-/.test(an.r || "") && an.db.length === 1 && !an.db[0].n && !an.db[0].m && an.db[0].a, `radicado ${an.r} · ${an.db.length} caso(s) sin nombre ni correo`);
  ok("E-9 sin duplicados por doble envío", an.db.length === 1, `${an.db.length} caso registrado tras dos clics`);
  ok("E-10 confirmación sin prometer Mis solicitudes", an.nota, "pide guardar el radicado");

  // Seguimiento: Valentina lo ve en Mis solicitudes; admin en la gestión
  const vp = await ctx.newPage(); await vp.goto(RES + "#ingresar"); await w(1500);
  await vp.fill('#fusIngreso [name="correo"]', "valentina.gomez@demo.uao.edu.co"); await vp.fill('#fusIngreso [name="clave"]', CL); await vp.click('#fusIngreso button[type="submit"]'); await w(2500);
  await vp.goto(RES + "#mis-solicitudes"); await w(2500);
  const mine = await vp.evaluate(r => document.querySelector("#app").innerText.includes(r), rad.r);
  ok("E-11 aparece en Mis solicitudes", mine, `${rad.r} visible para Valentina`);
  await vp.goto(RES + "#salir"); await w(1200);
  await vp.goto(RES + "#ingresar"); await w(1200);
  await vp.fill('#fusIngreso [name="correo"]', "laura.mendez@demo.uao.edu.co"); await vp.fill('#fusIngreso [name="clave"]', CL); await vp.click('#fusIngreso button[type="submit"]'); await w(2500);
  const adm = await vp.evaluate((rs) => { const l = (typeof xCasos === "function" ? xCasos() : []).map(c => c.radicado); return rs.map(r => l.includes(r)) }, [rad.r, an.r]);
  ok("E-12 visibles en la gestión administrativa", adm.every(Boolean), `identificado: ${adm[0]} · anónimo: ${adm[1]}`);

  // Renovaciones simultáneas (otro equipo/usuario): solo una avanza
  const sim = await pg.evaluate(async (e) => {
    const n = await CRAI_USO.iniciar(e.c, "santiago.rodriguez@demo.uao.edu.co", "crai-demo-2026"); if (!n.ok) return [false, false, "no inició: " + n.error, -1];
    const s = n.sesion;
    const off = +localStorage.getItem("crai-uso-desfase"); localStorage.setItem("crai-uso-desfase", String(off + (s.fin - CRAI_USO.ahora()) - 5 * 60e3));
    const [a, b] = await Promise.all([CRAI_USO.renovar(s.id), CRAI_USO.renovar(s.id)]);
    return [a.ok, b.ok, b.error || a.error, CRAI_USO.porId(s.id).renovaciones.length];
  }, eq);
  ok("C-12 renovaciones simultáneas: una sola", [sim[0], sim[1]].filter(Boolean).length === 1 && sim[3] === 1, `aprobadas ${[sim[0], sim[1]].filter(Boolean).length} · la otra: «${sim[2]}»`);

  // Vencimiento
  const ven = await pg.evaluate(async () => { const s = CRAI_USO.estado(CRAI_EQUIPO_SIM.id); const off = +localStorage.getItem("crai-uso-desfase"); localStorage.setItem("crai-uso-desfase", String(off + (s.fin - CRAI_USO.ahora()) + 60e3)); return s.id });
  await w(6500);
  const v2 = await pg.evaluate((id) => ({ h: document.querySelector(".eq-caja h1")?.textContent, e: CRAI_USO.porId(id).estado }), ven);
  ok("C-17 vencimiento cierra la sesión", v2.e === "vencida" && /terminó/.test(v2.h || ""), `estado ${v2.e} · «${v2.h}»`);
  // Móvil
  const m = await b.newContext({ viewport: { width: 390, height: 844 } }); const mm = await m.newPage(); await mm.goto(EQ); await w(1500);
  const ov = await mm.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok("D-3 pantalla del equipo en móvil", ov <= 0, `exceso horizontal ${ov}px`);
  await pg.evaluate(() => localStorage.removeItem("crai-uso-desfase"));
  ok("CDE sin errores de página", !errs.length, errs.slice(0, 3).join(" | ") || "0 errores");
  await b.close(); const p = R.filter(x => x.c).length; console.log(`\n==== ${p} de ${R.length} pasan ====`);
})();
