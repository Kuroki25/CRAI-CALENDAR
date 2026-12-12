/* Módulo A/H/I: migración de datos, persistencia, filtros y renombre. */
const { chromium } = require(process.env.PW);
const B = "http://127.0.0.1:8777";
const R = []; const ok = (i, c, d) => { R.push({ i, c, d }); console.log(`${c ? "PASA " : "FALLA"} ${i.padEnd(34)} ${d}` ) };
const esperar = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();

  /* -- 1. Migración desde v3 (ids pf-* y crai-*) sin borrar lo demás -- */
  let ctx = await b.newContext(); let pg = await ctx.newPage();
  let errs = []; pg.on("pageerror", e => errs.push(String(e).slice(0, 150)));
  await pg.goto(B + "/calendario/index.html"); await esperar(3500);
  // Simula el estado que dejó la v3: documentos con ids pf-*/crai-* y marca v3, más un dato del CRAI que no debe perderse.
  await pg.evaluate(() => {
    const o = JSON.parse(localStorage.getItem("crai-datos"));
    o.perfiles["pf-irlendi"] = { nombre: "Irlendi", slug: "irlendi-v3", origen: "encargo-2026-12-09" };
    o.tipos["crai-de-cero-a-codigo"] = { nombre: "De cero a código", origen: "encargo-2026-12-09" };
    o.tipos["crai-cine-foro"] = { nombre: "Cine", origen: "encargo-2026-12-09" };
    o.reservas["r-uso-v3"] = { tipoId: "crai-cine-foro", estado: "confirmada", inicio: Date.now() };   // en uso: no se borra
    o.equipo["eq-maira-vallejo"].editadoPorCRAI = true; o.equipo["eq-maira-vallejo"].cargo = "Cargo editado a mano";
    o.config.semillaCRAI = { version: 3 };
    localStorage.setItem("crai-datos", JSON.stringify(o));
  });
  await pg.reload(); await esperar(3500);
  const m = await pg.evaluate(() => ({
    pf: Object.keys(S.perfiles).filter(k => k.startsWith("pf-")), crai: Object.keys(S.tipos).filter(k => k.startsWith("crai-")),
    v: S.config.semillaCRAI.version, maira: S.equipo["eq-maira-vallejo"].cargo, irl: !!S.perfiles["irlendi"],
  }));
  ok("A-M1 retira ids rotos de la v3", m.pf.length === 0 && !m.crai.includes("crai-de-cero-a-codigo"), `pf-*: ${m.pf.join(",") || "ninguno"} · crai-*: ${m.crai.join(",")}`);
  ok("A-M2 no borra lo que tiene reservas", m.crai.includes("crai-cine-foro"), "crai-cine-foro se conserva porque una reserva lo usa");
  ok("A-M3 respeta ediciones del CRAI", m.maira === "Cargo editado a mano", `cargo de Maira: «${m.maira}»`);
  ok("A-M4 marca de versión v6", m.v === 6 && m.irl, `semilla v${m.v} · perfil irlendi ${m.irl ? "presente" : "FALTA"}`);
  ok("A-M5 sin errores de página", !errs.length, errs[0] || "0 errores");
  await ctx.close();

  /* -- 1b. Siembra v4 guardada y Calendario sin volver a abrir: Reserva no
   *        debe mostrar nombres viejos ni la foto retirada (puente.alDia). -- */
  ctx = await b.newContext(); pg = await ctx.newPage(); errs = []; pg.on("pageerror", e => errs.push(String(e).slice(0, 150)));
  await pg.goto(B + "/calendario/index.html"); await esperar(3500);
  await pg.evaluate(() => {
    const o = JSON.parse(localStorage.getItem("crai-datos"));
    o.equipo["eq-alex"].nombre = "Alex"; o.equipo["eq-jhon-saa"].nombre = "Jhon Eduar Saa";
    o.equipo["eq-jhon-saa"].foto = "fotos/eq-jhon-edward-web.jpg"; o.perfiles["jhon-saa"].nombre = "Jhon Eduar Saa";
    o.equipo["eq-yeimi"].nombre = "Yeimi"; o.equipo["eq-yeimi"].editadoPorCRAI = true;
    o.config.semillaCRAI = { version: 4 };
    localStorage.setItem("crai-datos", JSON.stringify(o));
  });
  await pg.goto(B + "/reserva/index.html#asesorias"); await esperar(3000);
  const v4 = await pg.evaluate(() => {
    const cards = [...document.querySelectorAll("#fus-res .fus-card")];
    const jh = cards.find(c => c.querySelector("h3").textContent === "Jhon Edward Saa");
    return { nombres: cards.map(c => c.querySelector("h3").textContent), jfoto: jh && jh.querySelector("img.fus-foto") && jh.querySelector("img.fus-foto").getAttribute("src"),
      marca: JSON.parse(localStorage.getItem("crai-datos")).config.semillaCRAI.version };
  });
  ok("A-P1 Reserva ve el directorio nuevo", v4.nombres.includes("Alexander Cabal") && v4.nombres.includes("Jhon Edward Saa") && !v4.nombres.includes("Alex"),
    `sin abrir el Calendario: ${v4.nombres.filter(n => /Alex|Jhon/.test(n)).join(", ")}`);
  ok("A-P2 sin la foto retirada", /eq-jhon-edward-saa-web\.jpg$/.test(v4.jfoto || ""), `foto de Jhon: ${v4.jfoto}`);
  ok("A-P3 respeta ediciones y no escribe", v4.nombres.includes("Yeimi") && v4.marca === 4, `Yeimi editada a mano se conserva · marca guardada sigue en v${v4.marca}`);
  await ctx.close();

  /* -- 2. Instalación limpia + persistencia -- */
  ctx = await b.newContext(); pg = await ctx.newPage(); errs = []; pg.on("pageerror", e => errs.push(String(e).slice(0, 150)));
  await pg.goto(B + "/calendario/index.html"); await esperar(3500);
  const c1 = await pg.evaluate(() => ({ eq: Object.keys(S.equipo).length, ar: Object.keys(S.areas).length, ti: Object.keys(S.tipos).length }));
  await pg.evaluate(() => store.update("equipo", "eq-ulises", { cargo: "Prueba de persistencia", editadoPorCRAI: true }));
  await pg.reload(); await esperar(3000);
  const c2 = await pg.evaluate(() => S.equipo["eq-ulises"].cargo);
  ok("A-L1 instalación limpia completa", c1.eq === 14 && c1.ar === 2 && c1.ti >= 5, `${c1.eq} personas · ${c1.ar} áreas · ${c1.ti} servicios`);
  ok("A-L2 recargar no borra cambios", c2 === "Prueba de persistencia", `cargo de Ulises tras recargar: «${c2}»`);

  /* -- 3. Renombre BREAK cultural -- */
  const ren = await pg.evaluate(() => ({
    tipo: S.tipos["crai-cultural"].nombre, area: S.areas["area-cultural"]?.nombre || "(retirada en la v6)",
    viejo: JSON.stringify([S.tipos, S.areas, S.equipo, S.perfiles]).match(/CRAI Cultural/g) || [],
  }));
  ok("I-1 servicio renombrado, id conservado", ren.tipo === "BREAK cultural", `tipos["crai-cultural"].nombre = «${ren.tipo}»`);
  ok("I-2 sin «CRAI Cultural» en datos", !ren.viejo.length, `${ren.viejo.length} apariciones · área: «${ren.area}»`);
  await pg.goto(B + "/calendario/index.html#reservar-crai-cultural"); await esperar(2000);
  const pubTxt = await pg.evaluate(() => document.body.innerText);
  ok("I-3 página pública dice BREAK cultural", /BREAK cultural/.test(pubTxt) && !/CRAI Cultural/.test(pubTxt), (pubTxt.match(/.{0,30}BREAK cultural.{0,20}/) || ["no aparece"])[0].replace(/\s+/g, " "));

  /* -- 4. Filtros de asesorías -- */
  await pg.goto(B + "/reserva/index.html#asesorias"); await esperar(2500);
  const nombres = () => pg.evaluate(() => [...document.querySelectorAll("#fus-res .fus-card h3")].map(h => h.textContent));
  const cuenta = () => pg.evaluate(() => document.querySelector("#fus-cuenta").textContent);
  const todos = await nombres();
  /* v6: dos áreas. Jhon está en Servicios para el aprendizaje, no en investigación. */
  await pg.selectOption("#fus-f-area", "area-servicio-investigacion"); await esperar(200);
  const inv = await nombres();
  await pg.selectOption("#fus-f-area", "area-servicio-usuario"); await esperar(200);
  const su = await nombres();
  ok("H-1 Jhon en Servicios para el aprendizaje", su.includes("Jhon Edward Saa") && !inv.includes("Jhon Edward Saa"), `Investigación: ${inv.join(", ")} · Aprendizaje: ${su.join(", ")}`);
  await pg.selectOption("#fus-f-serv", "crai-cultural"); await esperar(200);
  const comb = await nombres(); const cc = await cuenta();
  ok("H-2 filtros combinados", comb.length === 1 && comb[0] === "Jhon Edward Saa", `área Aprendizaje + servicio BREAK cultural → ${comb.join(", ")} · «${cc}»`);
  await pg.fill("#fus-f-q", "zzzz"); await esperar(200);
  const vacio = await pg.evaluate(() => !!document.querySelector(".fus-vacio-caja"));
  ok("H-3 estado vacío", vacio, vacio ? "muestra «Nadie coincide…»" : "no aparece");
  await pg.click("#fus-f-limpiar"); await esperar(300);
  const tras = await nombres();
  ok("H-4 limpiar filtros", tras.length === todos.length, `${tras.length} de ${todos.length} tras limpiar`);

  /* -- 5. Directorio del 2026-12-10: nombres completos y 14 fotos -- */
  await pg.evaluate(() => document.querySelectorAll("#fus-res img.fus-foto").forEach(i => i.loading = "eager")); await esperar(1500);
  const fot = await pg.evaluate(() => {
    const cards = [...document.querySelectorAll("#fus-res .fus-card")];
    return { n: cards.length, conFoto: cards.filter(c => { const i = c.querySelector("img.fus-foto"); return i && i.complete && i.naturalWidth === 320 }).length,
      ini: cards.filter(c => c.querySelector(".fus-ini")).map(c => c.querySelector("h3").textContent),
      nombres: cards.map(c => c.querySelector("h3").textContent) };
  });
  const esperados = ["Adriana Córdoba", "Alexander Cabal", "Augusto José Pérez", "Diego Armando Rosero", "Diego Mauricio Peláez", "Hugo Alberto Gallo", "Irlendy Ruiz",
    "Jhon Edward Saa", "Leidy Yuliana Galeano", "Maira Isabel Vallejo", "Marlyn Adriana Perdomo", "Nayive Lasso", "Ulises Enrique Rebolledo", "Yeimi Marín"];
  const faltan = esperados.filter(x => !fot.nombres.includes(x));
  ok("J-1 los 14 del directorio", fot.n === 14 && !faltan.length, faltan.length ? "faltan: " + faltan.join(", ") : "14 personas con nombre completo");
  ok("J-2 las 14 fotos cargan", fot.conFoto === 14 && !fot.ini.length, `${fot.conFoto} fotos de 320 px · con iniciales: ${fot.ini.join(", ") || "nadie"}`);
  const fuente = await pg.evaluate(() => fetch("../fusion/datos-crai.js").then(r => r.text()));
  const correos = (fuente.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || []).filter(c => c !== "crai@uao.edu.co");
  const tel = fuente.match(/3188000|\+57\d{6,}|ext\. ?\d{4,}/gi) || [];
  ok("J-3 sin correos ni teléfonos personales", !correos.length && !tel.length, `correos: ${correos.join(", ") || "ninguno"} · teléfonos: ${tel.join(", ") || "ninguno"}`);
  const vieja = await pg.evaluate(() => fetch("../calendario/fotos/eq-jhon-edward-web.jpg").then(r => r.status));
  ok("J-4 la foto anterior de Jhon ya no está", vieja === 404, `HTTP ${vieja}`);
  const dup = todos.filter((x, i) => todos.indexOf(x) !== i);
  ok("H-5 sin personas duplicadas", !dup.length, `${todos.length} personas: ${todos.join(", ")}`);
  ok("H-6 mismos datos que la administración", todos.length === c1.eq, `asesorías ${todos.length} = directorio ${c1.eq}`);
  ok("H-7 sin errores", !errs.length, errs[0] || "0 errores");
  await b.close();
  const p = R.filter(x => x.c).length; console.log(`\n==== ${p} de ${R.length} pasan ====`);
})();
