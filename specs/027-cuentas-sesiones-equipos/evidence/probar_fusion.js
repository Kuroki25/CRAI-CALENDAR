/* Prueba la aplicación local fusionada: ambas apps, la fusión y el correo. */
const path = require("path"), fs = require("fs");
const { chromium, devices } = require(process.env.PW);
const B = process.argv[2] || "http://127.0.0.1:8777";
const OUT = process.argv[3] || "./fus";
fs.mkdirSync(OUT, { recursive: true });
const R = [];
const ok = (i, c, d) => { R.push({ i, c, d }); console.log(`${c ? "PASA " : "FALLA"} ${i.padEnd(30)} ${d}`) };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  const pg = await ctx.newPage();
  let errs = [], f404 = [];
  pg.on("pageerror", e => errs.push(String(e).slice(0, 130)));
  pg.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text().slice(0, 110)) });
  pg.on("response", r => { if (r.status() >= 400) f404.push(r.status() + " " + r.url().replace(B, "")) });

  /* ---- 1. portal ---- */
  await pg.goto(B + "/", { waitUntil: "domcontentloaded" }); await pg.waitForTimeout(600);
  const port = await pg.evaluate(() => ({
    h1: document.querySelector("h1")?.textContent || "",
    apps: [...document.querySelectorAll(".app h2")].map(x => x.textContent),
    logo: (() => { const i = document.querySelector(".barra img"); return i && i.naturalWidth > 0 })(),
  }));
  ok("P1 portal", port.apps.join("|") === "Reserva de espacios|Calendario CRAI|Computadores del CRAI" && port.logo && !errs.length,
    `«${port.h1}» · ${port.apps.join(" + ")} · logotipo ${port.logo ? "carga" : "ROTO"}${errs.length ? " · " + errs[0] : ""}`);

  /* ---- 2. Reserva intacta + fusión ---- */
  errs = []; f404 = [];
  await pg.goto(B + "/reserva/index.html", { waitUntil: "domcontentloaded" }); await pg.waitForTimeout(2500);
  const res = await pg.evaluate(() => ({
    mods: document.querySelectorAll('script[src^="js/"]').length,
    nav: [...document.querySelectorAll("#nav a")].map(a => a.textContent.trim()),
    hero: document.querySelector(".hero h1")?.textContent || "",
    vino: getComputedStyle(document.documentElement).getPropertyValue("--vino").trim(),
    equipo: !!window.CRAI_EQUIPO,
  }));
  ok("R1 reserva carga", res.mods === 26 && !errs.length && !f404.length,
    `${res.mods} módulos JS · «${res.hero}» · ${f404.length} peticiones fallidas${errs.length ? " · " + errs[0] : ""}`);
  ok("R2 identidad intacta", res.vino === "#7B1C34", `--vino ${res.vino}`);
  ok("R3 Asesorías en el menú", res.nav.includes("Asesorías"), res.nav.join(" · "));

  /* ---- 3. vista de asesorías con fotos ---- */
  errs = [];
  await pg.evaluate(() => { location.hash = "#asesorias" }); await pg.waitForTimeout(900);
  const ase = await pg.evaluate(() => {
    const cards = [...document.querySelectorAll(".fus-card")];
    return {
      n: cards.length,
      personas: cards.map(c => c.querySelector("h3")?.textContent).filter(Boolean),
      fotos: [...document.querySelectorAll("img.fus-foto")].map(i => ({ src: i.getAttribute("src").split("/").pop(), ok: i.naturalWidth > 0 })),
      ini: document.querySelectorAll(".fus-ini").length,
      enlaces: [...document.querySelectorAll('.fus-card a[href*="#reservar-"]')].map(a => a.getAttribute("href").split("#")[1]),
      h1: document.querySelector("h1")?.textContent || "",
    };
  });
  ok("A1 vista de asesorías", ase.n >= 4 && !errs.length, `${ase.n} tarjetas · «${ase.h1}» · ${ase.personas.join(", ")}`);
  ok("A2 fotos reales cargan", ase.fotos.length > 0 && ase.fotos.every(f => f.ok),
    ase.fotos.map(f => f.src + (f.ok ? " ok" : " ROTA")).join(" · ") + ` · ${ase.ini} con iniciales`);
  /* Desde la v6 (pedido del 2026-12-11) los servicios sin persona ya no tienen
   * tarjeta propia: en su lugar está el «Calendario de actividades». «Elegir
   * fecha» queda en la tarjeta de cada persona que atiende servicios. */
  const sinGrid = await pg.evaluate(() => !document.body.innerText.includes("Servicios que atiende el área") && !!document.querySelector("#fus-act"));
  ok("A3 enlaces a elegir fecha", ase.enlaces.length >= 4 && sinGrid, ase.enlaces.join(" · ") + (sinGrid ? " · calendario de actividades en lugar de las tarjetas de servicio" : " · SIGUEN las tarjetas de servicio"));
  await pg.screenshot({ path: path.join(OUT, "a-asesorias.png"), fullPage: false });

  /* ---- 4. navegación cruzada desde el admin de Reserva ---- */
  await pg.evaluate(() => CRAI_CUENTAS.ingresar("laura.mendez@demo.uao.edu.co", "crai-demo-2026")); await pg.reload(); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { try { demoVer("admin") } catch (_) { location.hash = "#admin" } });
  await pg.waitForTimeout(1500);
  const cruz = await pg.evaluate(() => [...document.querySelectorAll(".fus-otro-admin a")].map(a => ({ t: a.textContent, h: a.getAttribute("href") })));
  ok("X1 enlace al otro panel", cruz.length >= 2, cruz.map(c => c.t).join(" · ") || "no aparece");

  /* ---- 5. Calendario carga con la fusión ---- */
  errs = []; f404 = [];
  await pg.goto(B + "/calendario/index.html", { waitUntil: "domcontentloaded" }); await pg.waitForTimeout(3000);
  const cal = await pg.evaluate(() => ({
    perfiles: typeof S !== "undefined" ? Object.keys(S.perfiles || {}) : [],
    tipos: typeof S !== "undefined" ? Object.keys(S.tipos || {}) : [],
    nav: [...document.querySelectorAll("#nav a")].map(a => a.textContent.trim()),
    volver: !!document.querySelector(".fus-volver"),
  }));
  const mios = ["irlendi", "maira-vallejo", "jhon-saa", "diego-rosero"].filter(x => cal.perfiles.includes(x));
  const servs = ["cine-foro", "servicios-aprendizaje", "asesoria-aprendizaje", "crai-cultural", "de-cero-a-codigo"].filter(x => cal.tipos.includes(x));
  ok("C1 calendario carga", !errs.length && !f404.length, `${cal.perfiles.length} perfiles · ${cal.tipos.length} servicios${errs.length ? " · " + errs[0] : ""}${f404.length ? " · 404: " + f404[0] : ""}`);
  ok("C2 equipo registrado", mios.length === 4, `${mios.length}/4: ${mios.join(", ")}`);
  ok("C3 servicios registrados", servs.length === 5, `${servs.length}/5: ${servs.join(", ")}`);
  ok("C4 enlace de vuelta a Reserva", cal.volver, cal.volver ? "presente en la barra lateral" : "no aparece");
  ok("C5 Constancia en el menú", cal.nav.some(x => /Constancia/i.test(x)), cal.nav.filter(x => /Constancia|Config|Equipo/i.test(x)).join(" · "));

  await pg.evaluate(() => CRAI_CUENTAS.ingresar("valentina.gomez@demo.uao.edu.co", "crai-demo-2026"));
  /* ---- 6. página pública de un servicio: elegir fecha ---- */
  errs = [];
  await pg.goto(B + "/calendario/index.html#reservar-de-cero-a-codigo", { waitUntil: "domcontentloaded" });
  await pg.waitForTimeout(2200);
  const pub = await pg.evaluate(() => {
    const t = document.body.innerText;
    return {
      titulo: document.querySelector("h1,h2")?.textContent || "",
      tieneServicio: /De cero a c[oó]digo/i.test(t),
      dias: document.querySelectorAll("[data-dia], .dia, .cal-dia, button[data-fecha]").length,
      txt: t.slice(0, 160).replace(/\s+/g, " "),
    };
  });
  ok("B1 página pública del servicio", pub.tieneServicio && !errs.length,
    `«${pub.titulo}» · ${pub.dias} elementos de fecha · ${pub.txt.slice(0, 80)}`);
  await pg.screenshot({ path: path.join(OUT, "b-publica.png"), fullPage: false });

  /* ---- 7. correo: crear una reserva y comprobar la constancia ---- */
  const mail = await pg.evaluate(async () => {
    const esperar = ms => new Promise(r => setTimeout(r, ms));
    const tipo = S.tipos["de-cero-a-codigo"]; if (!tipo) return { err: "no existe el servicio" };
    tipo.id = tipo.id || "de-cero-a-codigo";
    // pedir a la propia aplicación un horario realmente libre, en vez de inventarlo
    const T = { ...tipo, id: "de-cero-a-codigo" };
    let slot = null, err = null;
    for (let d = 1; d <= 20 && !slot; d++) {
      const dia = new Date(Date.now() + d * 864e5);
      const libres = slotsDia(T, dkey(dia.getTime()), null) || [];
      if (libres.length) slot = libres[0];
    }
    if (!slot) return { err: "la aplicación no ofrece ningún horario libre en 20 días" };
    try {
      await crearReserva(T, slot,
        { nombre: "Persona de prueba", email: "prueba@demo.uao", telefono: "", tipoUsuario: "estudiante" });
    } catch (e) { err = String(e.message || e); }
    await esperar(900);
    let cola = []; try { cola = JSON.parse(localStorage.getItem("crai-fusion-correos") || "[]") } catch (_) {}
    return { n: cola.length, ultimo: cola[cola.length - 1] || null, err, slot };
  });
  ok("M1 correo al solicitante", !!(mail.ultimo && mail.ultimo.para === "prueba@demo.uao"),
    mail.ultimo ? `para ${mail.ultimo.para} · «${mail.ultimo.asunto.slice(0, 58)}»` : "no se registró (" + (mail.err || "sin cola") + ")");
  ok("M2 el mensaje lleva los datos", !!(mail.ultimo && /De cero a c[oó]digo/.test(mail.ultimo.cuerpo) && /Persona de prueba/.test(mail.ultimo.cuerpo)),
    mail.ultimo ? mail.ultimo.cuerpo.split("\n").filter(l => /Servicio|Cuándo/.test(l)).join(" | ").trim() : "-");
  ok("M3 no dice «enviado»", !!(mail.ultimo && mail.ultimo.estado === "en_cola"),
    mail.ultimo ? "estado: " + mail.ultimo.estado : "-");

  await pg.evaluate(() => CRAI_CUENTAS.ingresar("laura.mendez@demo.uao.edu.co", "crai-demo-2026"));
  /* ---- 8. constancia en administración ---- */
  await pg.goto(B + "/calendario/index.html#fus-correos", { waitUntil: "domcontentloaded" });
  await pg.waitForTimeout(1600);
  const con = await pg.evaluate(() => ({
    filas: document.querySelectorAll(".fus-tabla tbody tr").length,
    h1: document.querySelector(".panel h1")?.textContent || "",
    mailto: document.querySelectorAll('a[href^="mailto:"]').length,
  }));
  ok("M4 constancia en administración", con.filas >= 1 && /Constancia/i.test(con.h1),
    `«${con.h1}» · ${con.filas} registro(s) · ${con.mailto} botón(es) «Abrir en mi correo»`);
  await pg.screenshot({ path: path.join(OUT, "c-constancia.png"), fullPage: false });

  /* ---- 9. móvil ---- */
  const cm = await b.newContext({ ...devices["iPhone 13"] });
  const pm = await cm.newPage();
  const em = [];
  pm.on("pageerror", e => em.push(String(e).slice(0, 100)));
  await pm.goto(B + "/reserva/index.html#asesorias", { waitUntil: "domcontentloaded" });
  await pm.waitForTimeout(2200);
  const ov = await pm.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok("D1 móvil 390px", ov <= 0 && !em.length, `exceso ${ov}px · ${em.length} errores`);
  await pm.screenshot({ path: path.join(OUT, "d-movil.png"), fullPage: false });

  await b.close();
  const p = R.filter(x => x.c).length;
  console.log(`\n==== ${p} de ${R.length} pasan ====`);
  if (p < R.length) { console.log("\nFALLAN:"); R.filter(x => !x.c).forEach(x => console.log("  " + x.i + " — " + x.d)) }
  fs.writeFileSync(path.join(OUT, "resultado.json"), JSON.stringify({ fecha: new Date().toISOString(), R, ase, cal, mail }, null, 2));
  process.exit(p === R.length ? 0 : 1);
})();
