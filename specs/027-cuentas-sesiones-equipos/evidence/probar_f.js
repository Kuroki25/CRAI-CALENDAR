/* F y G: directorio, invitación, desactivar, fotografías. */
const { chromium } = require(process.env.PW); const path = require("path");
const B = "http://127.0.0.1:8777"; const R = [];
const ok = (i, c, d) => { R.push({ i, c, d }); console.log(`${c ? "PASA " : "FALLA"} ${i.padEnd(34)} ${d}`) };
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } }); const pg = await ctx.newPage();
  const errs = []; pg.on("pageerror", e => errs.push(String(e).slice(0, 150)));
  await pg.goto(B + "/calendario/index.html"); await w(3500);
  await pg.evaluate(() => savePriv({ ...PRIV, asistenteOmitido: true })); await w(400);
  await pg.evaluate(() => CRAI_CUENTAS.ingresar("laura.mendez@demo.uao.edu.co", "crai-demo-2026"));
  await pg.goto(B + "/calendario/index.html#equipos"); await pg.reload(); await w(3500);
  const k = await pg.evaluate(() => ({
    v: [...document.querySelectorAll(".kpis .kpi .v")].map(x => +x.textContent), l: [...document.querySelectorAll(".kpis .kpi .l")].map(x => x.textContent),
    pend: [...document.querySelectorAll("tbody .est")].filter(x => /por confirmar/.test(x.textContent)).length,
    act: Object.values(S.equipo).filter(m => m.activo !== false).length,
    conf: Object.values(S.perfiles).filter(p => p.equipoId && !p.pendienteConfirmacion).length,
    barra: !!document.querySelector(".fus-dir-barra"),
  }));
  ok("F-1 indicadores calculados", k.v[0] === k.act && k.v[1] === k.conf && k.v[2] === k.act - k.conf, `${k.v.join(" / ")} · ${k.l.join(" / ")}`);
  ok("F-2 precargados no salen «Activo»", k.pend === 4, `${k.pend} perfiles «Precargado · por confirmar»`);
  ok("F-3 buscador del directorio", k.barra, k.barra ? "presente" : "no aparece");
  await pg.fill("[data-fus-dir-q]", "jhon"); await w(200);
  const vis = await pg.evaluate(() => [...document.querySelectorAll("tbody tr")].filter(t => !t.hidden).map(t => t.querySelector("b").textContent));
  ok("F-4 buscar por nombre", vis.length === 1 && /Jhon/.test(vis[0]), vis.join(", "));
  await pg.fill("[data-fus-dir-q]", ""); await w(100);

  /* Agregar persona con áreas */
  await pg.click('[data-act="eq-nuevo"]'); await w(500);
  await pg.fill('[data-form="eq-miembro"] [name="nombre"]', "Persona Prueba Directorio");
  await pg.fill('[data-form="eq-miembro"] [name="email"]', "persona.prueba@demo.uao.edu.co");
  await pg.fill('[data-form="eq-miembro"] [name="cargo"]', "Cargo de prueba");
  await pg.check('[data-fus-area="area-servicio-investigacion"]'); await pg.check('[data-fus-area="area-servicio-usuario"]');
  await pg.click('[data-form="eq-miembro"] button[type="submit"]'); await w(900);
  const nuevo = await pg.evaluate(() => S.equipo["eq-persona-prueba-directorio"] || null);
  ok("F-5 agregar persona con varias áreas", !!nuevo && nuevo.areas.length === 2, nuevo ? `áreas: ${nuevo.areas.join(", ")}` : "no se guardó");

  /* Editar */
  await pg.evaluate(() => modalMiembro("eq-persona-prueba-directorio")); await w(400);
  await pg.fill('[data-form="eq-miembro"] [name="cargo"]', "Cargo editado");
  await pg.uncheck('[data-fus-area="area-servicio-investigacion"]');
  await pg.click('[data-form="eq-miembro"] button[type="submit"]'); await w(900);
  const ed = await pg.evaluate(() => S.equipo["eq-persona-prueba-directorio"]);
  ok("F-6 editar persona", ed.cargo === "Cargo editado" && ed.areas.join() === "area-servicio-usuario", `cargo «${ed.cargo}» · áreas ${ed.areas.join(", ")}`);

  /* Invitación */
  await pg.evaluate(() => { const b = document.querySelector('[data-act="eq-invitar"][data-id="eq-persona-prueba-directorio"]'); b && b.click() }); await w(500);
  const inv = await pg.evaluate(() => ({
    txt: document.querySelector(".ia")?.textContent || "", copiar: !!document.querySelector('dialog [data-act="copiar-texto"], .modal [data-act="copiar-texto"]') || !!document.querySelector('[data-act="copiar-texto"]'),
    mailto: [...document.querySelectorAll('a.btn[href^="mailto:persona.prueba"]')].map(a=>a.textContent).join("|") || "", enviado: /correo enviado/i.test(document.body.innerText),
  }));
  const url = (inv.txt.match(/https?:\/\/\S+/) || [""])[0];
  ok("F-7 modal de invitación", inv.copiar && /Abrir en mi correo/.test(inv.mailto) && !inv.enviado, `«Copiar mensaje» · «${inv.mailto}» · nunca dice «Correo enviado»`);
  ok("F-8 enlace con la URL de esta app", url.startsWith(B) && !/claude/.test(url), url);
  await pg.keyboard.press("Escape"); await pg.evaluate(() => { try { cerrarModal() } catch (_) {} }); await w(300);

  /* Fotografía: rechazo de formato y carga válida */
  await pg.evaluate(() => modalMiembro("eq-persona-prueba-directorio")); await w(400);
  await pg.setInputFiles('[data-form="eq-miembro"] input[data-foto]', path.resolve("falso.gif")); await w(500);
  const e1 = await pg.evaluate(() => document.querySelector('[data-form="eq-miembro"] .err').textContent);
  await pg.setInputFiles('[data-form="eq-miembro"] input[data-foto]', path.resolve("foto-prueba.png")); await w(1200);
  await pg.click('[data-form="eq-miembro"] button[type="submit"]'); await w(900);
  const foto = await pg.evaluate(() => (S.equipo["eq-persona-prueba-directorio"].foto || "").slice(0, 22));
  ok("G-1 rechaza formato no permitido", /JPG, PNG o WEBP/.test(e1), `«${e1}»`);
  ok("G-2 carga y guarda la fotografía", foto.startsWith("data:image/"), foto || "sin foto");

  /* Desactivar: sale de asesorías, se conserva en el directorio */
  await pg.evaluate(() => document.querySelector('[data-act="eq-toggle"][data-id="eq-persona-prueba-directorio"]').click()); await w(800);
  const des = await pg.evaluate(() => ({ existe: !!S.equipo["eq-persona-prueba-directorio"], activo: S.equipo["eq-persona-prueba-directorio"].activo }));
  ok("F-9 desactivar sin borrar", des.existe && des.activo === false, `sigue en datos: ${des.existe} · activo: ${des.activo}`);

  await pg.goto(B + "/reserva/index.html#asesorias"); await w(2500);
  const ase = await pg.evaluate(() => ({
    nombres: [...document.querySelectorAll("#fus-res .fus-card h3")].map(h => h.textContent),
    fotos: [...document.querySelectorAll("#fus-res img.fus-foto")].map(i => ({ ok: i.naturalWidth > 0, s: i.getAttribute("src").slice(-30) })),
  }));
  ok("F-10 desactivada no aparece en asesorías", !ase.nombres.includes("Persona Prueba Directorio"), `${ase.nombres.length} personas`);
  ok("G-3 fotos sin romper en asesorías", ase.fotos.every(f => f.ok), `${ase.fotos.length} fotos, ${ase.fotos.filter(f => !f.ok).length} rotas`);

  /* Reactivar y ver la misma foto en asesorías */
  await pg.goto(B + "/calendario/index.html#equipos"); await w(2500);
  await pg.evaluate(() => document.querySelector('[data-act="eq-toggle"][data-id="eq-persona-prueba-directorio"]').click()); await w(800);
  await pg.goto(B + "/reserva/index.html#asesorias"); await w(2500);
  const misma = await pg.evaluate(() => { const c = [...document.querySelectorAll("#fus-res .fus-card")].find(c => /Persona Prueba/.test(c.textContent)); const i = c && c.querySelector("img.fus-foto"); return i ? i.getAttribute("src").slice(0, 22) : null });
  ok("G-4 misma foto en asesorías", !!misma && misma === foto, misma || "sin foto en la tarjeta");
  ok("F-11 sin errores de página", !errs.length, errs[0] || "0 errores");
  await b.close(); const p = R.filter(x => x.c).length; console.log(`\n==== ${p} de ${R.length} pasan ====`);
})();
