/* Verifica las cuatro correcciones de app/js/correcciones.js contra el sitio servido.
 * Uso: PW=<ruta/playwright> node verificar_correcciones.js <baseUrl> <salida> */
const path = require("path");
const fs = require("fs");
const { chromium, devices } = require(process.env.PW);

const BASE = process.argv[2] || "http://127.0.0.1:8765";
const OUT = process.argv[3] || "./salida-correcciones";
fs.mkdirSync(OUT, { recursive: true });

const R = [];
const ok = (id, d, det) => { R.push({ id, ok: !!d, det }); console.log(`${d ? "PASA " : "FALLA"} ${id}  ${det}`) };

(async () => {
  const b = await chromium.launch();

  /* ---------- escritorio ---------- */
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(String(e)));
  pg.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()) });

  await pg.goto(BASE + "/index.html", { waitUntil: "networkidle" });
  await pg.waitForTimeout(1800);

  ok("G0", errs.length === 0, errs.length ? errs.slice(0, 3).join(" | ") : "sin errores de pagina con el modulo nuevo cargado");

  const activas = await pg.evaluate(() => window.__craiCorr || null);

  // las vistas del personal viven en #admin: sin esa ruta no existe #abody
  // demoVer('admin') es el conmutador real de la demo: fija S.demoVista y navega
  await pg.evaluate(() => demoVer("admin"));
  await pg.waitForSelector("#abody", { timeout: 8000 });
  await pg.waitForTimeout(600);

  /* ---- C-01: xComentarios respeta el periodo ---- */
  const c1 = await pg.evaluate(() => {
    const d0 = JSON.parse(JSON.stringify(S.x.d));
    S.x.d = { desde: "1990-01-01", hasta: "2099-12-31" };
    const todo = xComentarios();
    const total = todo.length;
    // periodo estrecho: tomo la fecha del comentario mas reciente y uso solo ese dia
    const f = todo.length ? String(todo[0].fecha).slice(0, 10) : null;
    S.x.d = { desde: f, hasta: f };
    const uno = xComentarios();
    const fuera = uno.filter(x => String(x.fecha).slice(0, 10) !== f).length;
    S.x.d = d0;
    return { total, dia: f, enDia: uno.length, fuera };
  });
  ok("G1", c1.total > 0 && c1.fuera === 0 && c1.enDia < c1.total,
    `${c1.total} comentarios en todo el historico; al limitar a ${c1.dia} quedan ${c1.enDia} y ${c1.fuera} fuera del periodo`);

  /* ---- C-02: alertas de vencimiento honestas ---- */
  const c2 = await pg.evaluate(() => {
    S.tab = "xcorreo"; renderAdminBody();
    const ps = [...document.querySelectorAll(".panel")];
    const p = ps.find(x => x.querySelector("h2") && x.querySelector("h2").textContent.includes("Alertas de vencimiento"));
    const niveles = (xcfg().niveles || []).map(n => n.horas);
    return { txt: p ? (p.querySelector("p.note") || {}).textContent || "" : "(panel no encontrado)", niveles };
  });
  ok("G2", /tiempos de respuesta configurados/.test(c2.txt) && !/caso\(s\) vencido\(s\)/.test(c2.txt),
    `horas por nivel=[${c2.niveles}] · nota: "${c2.txt.slice(0, 95)}…"`);

  /* ---- C-03: aviso de datos personales en informes ---- */
  const c3 = await pg.evaluate(() => {
    const tipos = (typeof XINFORMES !== "undefined" ? XINFORMES.map(x => x[0]) : [...document.querySelectorAll("#xiTipo option")].map(o => o.value));
    const res = [];
    for (const t of (tipos.length ? tipos : ["ejecutivo"])) {
      S.x.inf.tipo = t; S.tab = "xinformes"; renderAdminBody();
      const a = document.querySelector(".crai-aviso-pd");
      const rep = xReporte(t);
      const cols = [];
      (rep.bloques || []).forEach(bl => ((bl.tabla || {}).cols || []).forEach(c => cols.push(c)));
      const pers = cols.filter(c => /solicitante|correo|radicado|nombre|documento|tel/i.test(c));
      res.push({ t, aviso: !!a, dice: a ? a.textContent.slice(0, 60) : null, pers: pers.length });
    }
    return res;
  });
  const conPD = c3.filter(x => x.pers > 0), sinPD = c3.filter(x => x.pers === 0);
  ok("G3", c3.every(x => x.aviso) && conPD.every(x => /no es del todo agregado/i.test(x.dice)) && sinPD.every(x => /es agregado/i.test(x.dice)),
    `${c3.length} informes revisados · ${conPD.length} avisados como no agregados (${conPD.map(x => x.t).join(", ")}) · ${sinPD.length} rotulados como agregados`);

  /* ---- C-04: solicitudes vencidas visibles ---- */
  const c4 = await pg.evaluate(async () => {
    // si la demo no dejo ninguna pendiente en el pasado, creo una con las mismas
    // funciones que usa la aplicacion, para probar el camino real
    const ahora = new Date();
    const hoy = ahora.toISOString().slice(0, 10);
    const previas = allItems().filter(x => x.estado === "pendiente" && x.fecha < hoy);
    let creada = null;
    if (!previas.length) {
      const ayer = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      const r = S.col.recursos.find(x => x.activo !== false && !x.eliminado) || S.col.recursos[0];
      const code = "CR-" + ayer.slice(2).replace(/-/g, "") + "-TEST1";
      await claim(r.id, ayer, 8 * 60, 9 * 60, code, "pendiente");
      const item = {
        codigo: code, uid: S.uid, recursoId: r.id, fecha: ayer, ini: 8 * 60, fin: 9 * 60,
        personas: 2, estado: "pendiente", creada: new Date().toISOString(),
        datos: { nombre: "Solicitante de prueba", motivo: "estudio" }, extra: {}, historial: []
      };
      await putItem(S.uid, code, item);
      S.todas[S.uid] = S.todas[S.uid] || {}; S.todas[S.uid][code] = item;
      creada = code;
    }
    S.tab = "solicitudes"; renderAdminBody();
    const av = document.querySelector(".crai-aviso-vencidas");
    const badges = [...document.querySelectorAll("tbody .badge")].filter(x => x.textContent.includes("Franja retenida"));
    return {
      creada, previas: previas.length, aviso: av ? av.textContent.slice(0, 90) : null,
      marcadas: badges.length, rojo: badges.length ? getComputedStyle(badges[0]).backgroundColor : null
    };
  });
  ok("G4", !!c4.aviso && c4.marcadas > 0,
    `${c4.previas} pendientes pasadas en la demo${c4.creada ? " (+1 creada para la prueba)" : ""} · ${c4.marcadas} fila(s) marcada(s) · fondo de la insignia ${c4.rojo}`);

  ok("G5", c4.rojo !== "rgb(213, 0, 50)",
    `la insignia NO usa el rojo reservado (--rojo #D50032); usa ${c4.rojo}`);

  await pg.screenshot({ path: path.join(OUT, "g-solicitudes-1366.png"), fullPage: false });
  await pg.evaluate(() => { S.tab = "xinformes"; renderAdminBody() });
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(OUT, "h-informes-1366.png"), fullPage: false });
  await pg.evaluate(() => { S.tab = "xcorreo"; renderAdminBody() });
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(OUT, "i-correo-1366.png"), fullPage: false });

  /* ---------- celular: sin desplazamiento horizontal ---------- */
  const ctxM = await b.newContext({ ...devices["iPhone 13"] });
  const pm = await ctxM.newPage();
  const errM = [];
  pm.on("pageerror", e => errM.push(String(e)));
  await pm.goto(BASE + "/index.html", { waitUntil: "networkidle" });
  await pm.waitForTimeout(1500);
  const ov = await pm.evaluate(() => {
    S.tab = "solicitudes"; if (typeof renderAdminBody === "function") renderAdminBody();
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
  ok("G6", ov <= 0 && errM.length === 0, `exceso horizontal ${ov}px en 390px · ${errM.length} errores`);
  await pm.screenshot({ path: path.join(OUT, "j-movil-390.png"), fullPage: false });

  await b.close();

  const pasan = R.filter(x => x.ok).length;
  console.log(`\n${pasan} de ${R.length} comprobaciones pasan`);
  console.log("correcciones activas segun consola: " + (activas || "(ver console.info)"));
  fs.writeFileSync(path.join(OUT, "resultado-correcciones.json"),
    JSON.stringify({ fecha: new Date().toISOString(), base: BASE, pasan, total: R.length, R, c1, c2, c3, c4 }, null, 2));
  process.exit(pasan === R.length ? 0 : 1);
})();
