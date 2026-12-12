/* Auditoría de recorridos completos sobre la app publicada.
 * No afirma nada: recorre, interactúa y reporta lo que encuentra.
 * Uso: PW=<ruta/playwright> node auditar_completo.js <baseUrl> <salida> */
const path = require("path"), fs = require("fs");
const { chromium, devices } = require(process.env.PW);
const BASE = process.argv[2], OUT = process.argv[3] || "./audit";
fs.mkdirSync(OUT, { recursive: true });

const R = [];
const rec = (id, estado, det) => { R.push({ id, estado, det }); console.log(`${estado.padEnd(9)} ${id.padEnd(34)} ${det}`) };
const OK = (i, d) => rec(i, "FUNCIONA", d), NO = (i, d) => rec(i, "FALLA", d), AUS = (i, d) => rec(i, "AUSENTE", d);

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  const pg = await ctx.newPage();
  let errs = [];
  pg.on("pageerror", e => errs.push(String(e).slice(0, 120)));
  pg.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text().slice(0, 110)) });

  await pg.goto(BASE + "/index.html", { waitUntil: "networkidle" });
  await pg.waitForTimeout(2000);

  /* ===== 1. RUTAS DEL USUARIO ===== */
  for (const [h, nom] of [["#inicio", "Inicio"], ["#buscar", "Búsqueda"], ["#mis-reservas", "Mis reservas"],
  ["#experiencia", "Tu experiencia"], ["#mis-solicitudes", "Mis solicitudes"]]) {
    errs = [];
    await pg.evaluate(x => { location.hash = x }, h);
    await pg.waitForTimeout(700);
    const r = await pg.evaluate(() => {
      const a = document.querySelector("#app") || document.body;
      return { txt: a.innerText.trim().length, h1: (a.querySelector("h1,h2") || {}).textContent || "", vacio: !!a.querySelector(".empty") };
    });
    (r.txt > 120 && !errs.length ? OK : NO)("ruta " + h, `${r.txt} caracteres · «${r.h1.trim().slice(0, 44)}»${r.vacio ? " · muestra estado vacío" : ""}${errs.length ? " · ERRORES: " + errs[0] : ""}`);
  }

  /* ===== 2. RESERVA COMPLETA, DE PRINCIPIO A FIN ===== */
  errs = [];
  const flujo = await pg.evaluate(async () => {
    const paso = [];
    const esperar = ms => new Promise(r => setTimeout(r, ms));
    location.hash = "#inicio"; await esperar(400);
    const f = document.querySelector("#uform"); if (!f) return { paso, err: "no existe #uform" };
    f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true }));
    await esperar(900);
    paso.push("buscar → " + location.hash);

    const exp = document.querySelector("button.u-exp");
    if (!exp) return { paso, err: "ningún tipo desplegable" };
    exp.click(); await esperar(500);
    const tiles = [...document.querySelectorAll(".u-tile:not([disabled])")];
    paso.push(`desplegar → ${tiles.length} recursos`);
    if (!tiles.length) return { paso, err: "ningún recurso seleccionable" };
    tiles[0].click(); await esperar(600);
    paso.push("seleccionar → " + (S.u.sel ? "S.u.sel fijado" : "SIN selección"));

    const sbRec = document.querySelector("#uSbRec");
    if (!sbRec) return { paso, err: "no aparece la barra de selección" };
    sbRec.click(); await esperar(500);
    const chk = document.querySelector("#uRecA");
    if (!chk) return { paso, err: "no abre el diálogo de recomendaciones" };
    chk.click(); chk.dispatchEvent(new Event("change", { bubbles: true })); await esperar(300);
    const go = document.querySelector("#uRecGo");
    paso.push("recomendaciones → aceptadas, continuar " + (go && !go.disabled ? "habilitado" : "DESHABILITADO"));
    if (go && !go.disabled) { go.click(); await esperar(800) }
    else { const g2 = document.querySelector("#uSbGo"); if (g2) { g2.click(); await esperar(800) } }

    const form = document.querySelector("#pNom");
    if (!form) return { paso, err: "no se abrió el formulario de reserva" };
    paso.push("formulario abierto");
    const set = (id, v) => { const e = document.querySelector(id); if (e) { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })) } };
    set("#pNom", "Persona de prueba"); set("#pCod", "0000000"); set("#pMail", "prueba@demo.uao.edu.co");
    set("#pProg", "Ingeniería Informática");
    const mot = document.querySelector("#rMot"); if (mot && mot.options.length > 1) { mot.selectedIndex = 1; mot.dispatchEvent(new Event("change", { bubbles: true })) }
    const ley = document.querySelector("#pLey"); if (ley && !ley.checked) ley.click();
    await esperar(300);
    const rgo = document.querySelector("#rgo");
    if (!rgo) return { paso, err: "no existe el botón de confirmar" };
    rgo.click(); await esperar(1500);
    const cod = Object.keys(S.mis || {});
    paso.push("confirmar → " + (cod.length ? "reserva " + cod[cod.length - 1] : "NINGUNA reserva creada"));
    return { paso, codigo: cod[cod.length - 1] || null, total: cod.length };
  });
  (flujo.codigo && !errs.length ? OK : NO)("flujo reserva completo",
    flujo.paso.join(" · ") + (flujo.err ? " · CORTA EN: " + flujo.err : "") + (errs.length ? " · ERRORES: " + errs[0] : ""));

  /* ===== 3. PERSISTENCIA TRAS RECARGAR ===== */
  if (flujo.codigo) {
    await pg.reload({ waitUntil: "networkidle" }); await pg.waitForTimeout(1800);
    const sigue = await pg.evaluate(c => !!(S.mis && S.mis[c]), flujo.codigo);
    (sigue ? OK : NO)("persistencia tras recargar", sigue ? `la reserva ${flujo.codigo} sigue ahí` : "la reserva se perdió al recargar");
  }

  /* ===== 4. LA RESERVA APARECE EN MIS RESERVAS, CON SU CÓDIGO ===== */
  if (flujo.codigo) {
    await pg.evaluate(() => { location.hash = "#mis-reservas" }); await pg.waitForTimeout(900);
    const v = await pg.evaluate(c => {
      const t = (document.querySelector("#app") || document.body).innerText;
      return { ve: t.includes(c), qr: !!document.querySelector(".qr, canvas, img[src^='data:image']") };
    }, flujo.codigo);
    (v.ve ? OK : NO)("reserva visible en Mis reservas", v.ve ? `${flujo.codigo} listada${v.qr ? " · con QR" : " · sin QR a la vista"}` : "no aparece");
  }

  /* ===== 5. TODAS LAS PESTAÑAS DEL PERSONAL ===== */
  await pg.evaluate(() => demoVer("admin"));
  await pg.waitForSelector("#abody", { timeout: 8000 }); await pg.waitForTimeout(600);
  const tabs = await pg.evaluate(() => [...document.querySelectorAll("#snav button")].map(b => [b.dataset.t, b.textContent.trim()]));
  for (const [t, nom] of tabs) {
    errs = [];
    const r = await pg.evaluate(async tt => {
      const esperar = ms => new Promise(r => setTimeout(r, ms));
      const b = [...document.querySelectorAll("#snav button")].find(x => x.dataset.t === tt);
      if (!b) return { err: "sin botón" };
      b.click(); await esperar(700);
      const el = document.querySelector("#abody");
      const btns = [...el.querySelectorAll("button")];
      const muertos = btns.filter(x => !x.onclick && !x.dataset || (!x.onclick && Object.keys(x.dataset).length === 0 && x.type !== "submit"));
      return { txt: el.innerText.trim().length, vacio: !!el.querySelector(".empty"), btns: btns.length, muertos: muertos.length };
    }, t);
    (r.txt > 80 && !errs.length ? OK : NO)("panel " + t,
      `«${nom.slice(0, 26)}» ${r.txt} caracteres · ${r.btns} botones${r.muertos ? `, ${r.muertos} sin manejador aparente` : ""}${r.vacio ? " · estado vacío" : ""}${errs.length ? " · ERRORES: " + errs[0] : ""}`);
  }

  /* ===== 6. FUNCIONES QUE EL ENCARGO PIDE: ¿EXISTEN? ===== */
  const busca = await pg.evaluate(() => {
    const t = document.body.innerText.toLowerCase();
    const g = s => typeof window[s] === "function";
    return {
      multiples: /a[ñn]adir a mi lista|reservas m[uú]ltiples|varias fechas/.test(t) || g("multiAgregar"),
      recurrencia: /recurrenc|repetir cada|serie/.test(t) || g("crearSerie"),
      aNombreDe: /a nombre de|solicitante no registrado/.test(t) || g("reservaPersonal"),
      calSemana: /vista semanal|por semana/.test(t) || g("calSemana"),
      renovar: g("renovarReserva") || /renovar/.test(t),
      idiomas: g("setIdioma") || !!document.querySelector("[data-lang]"),
      oscuro: !!getComputedStyle(document.documentElement).getPropertyValue("--bg-dark") || /tema oscuro/.test(t),
      festivos: /festivo|temporada/.test(t) || g("esFestivo"),
    };
  });
  for (const [k, v] of Object.entries(busca)) (v ? OK : AUS)("función " + k, v ? "presente" : "no existe en lo publicado");

  await pg.screenshot({ path: path.join(OUT, "admin.png") });
  await b.close();

  const f = R.filter(x => x.estado === "FALLA"), a = R.filter(x => x.estado === "AUSENTE");
  console.log(`\n==== ${R.length} comprobaciones · ${R.length - f.length - a.length} funcionan · ${f.length} fallan · ${a.length} ausentes ====`);
  if (f.length) { console.log("\nFALLAN:"); f.forEach(x => console.log("  " + x.id + " — " + x.det)) }
  if (a.length) console.log("\nAUSENTES: " + a.map(x => x.id.replace("función ", "")).join(", "));
  fs.writeFileSync(path.join(OUT, "auditoria.json"), JSON.stringify({ fecha: new Date().toISOString(), base: BASE, R, flujo, busca }, null, 2));
})();
