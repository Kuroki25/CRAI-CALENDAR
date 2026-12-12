/* Calendario de actividades (Reserva → Asesorías), áreas y fotos en administración.
 * Datos de prueba creados como los crearía la administración, rotulados «[PRUEBA]». */
const { chromium } = require(process.env.PW);
const B = "http://127.0.0.1:8777", CAL = B + "/calendario/index.html", RES = B + "/reserva/index.html";
const CL = "crai-demo-2026";
const R = []; const ok = (i, c, d) => { R.push({ i, c, d }); console.log(`${c ? "PASA " : "FALLA"} ${i.padEnd(40)} ${d}`) };
const w = ms => new Promise(r => setTimeout(r, ms));

/* Completa lo que pida el formulario público de inscripción. Elegir el tipo
 * de usuario hace aparecer «Programa»: se llena en una segunda pasada. */
async function llenarInscripcion(p) {
  for (let i = 0; i < 3; i++) {
    await p.evaluate(() => {
      const f = document.querySelector('form[data-form="sc-inscribir"]'); if (!f) return;
      f.querySelectorAll("input[type=checkbox][required]").forEach(c => c.checked = true);
      f.querySelectorAll("select").forEach(s => { if (!s.value && s.options.length > 1) { s.selectedIndex = 1; s.dispatchEvent(new Event("change", { bubbles: true })) } });
      f.querySelectorAll("input[required]:not([type=checkbox])").forEach(x => { if (!x.value) { x.value = "Programa de prueba"; x.dispatchEvent(new Event("input", { bubbles: true })) } });
    });
    await w(300);
  }
}

/* Ingreso real por el formulario de Reserva. */
async function ingresar(p, correo) {
  await p.goto(RES + "#salir"); await w(900); await p.goto(RES + "#ingresar"); await w(1300);
  await p.fill('#fusIngreso [name="correo"]', correo); await p.fill('#fusIngreso [name="clave"]', CL);
  await p.click('#fusIngreso button[type="submit"]'); await w(2200);
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  const adm = await ctx.newPage(); const errs = [];
  adm.on("pageerror", e => errs.push("cal: " + String(e).slice(0, 160)));
  await adm.goto(CAL); await w(3500);
  await adm.evaluate(c => CRAI_CUENTAS.ingresar("laura.mendez@demo.uao.edu.co", c), CL); await adm.reload(); await w(3500);

  /* ---- datos de prueba, por la capa de datos del Calendario ---- */
  const D = await adm.evaluate(async () => {
    const OFF = 5 * 3600e3, DIA = 864e5, key = new Date(Date.now() - OFF).toISOString().slice(0, 10);
    const d0 = Date.parse(key + "T00:00:00Z") + OFF, wd = (new Date(key + "T12:00:00Z").getUTCDay() + 6) % 7;
    const otro = wd < 6 ? 1 : -1;                         // otro día de la misma semana
    const at = (dia, h, m = 0) => d0 + dia * DIA + h * 3600e3 + m * 60e3;
    const base = { descripcion: "", facilitador: "", espacioId: "", lugar: "", enlace: "", listaEspera: true, inscripcionHasta: null, publico: "", constancia: true, creadoEn: Date.now(), codigo: "PRUEBA" };
    const caps = {
      "cap-prueba-a": { ...base, titulo: "[PRUEBA] Taller de Zotero", descripcion: "Organiza tus referencias.", facilitadorId: "maira-vallejo", areaId: "area-servicio-usuario", modalidad: "presencial", lugar: "Sala de formación", inicio: at(0, 10), fin: at(0, 12), cupo: 20, estado: "publicada" },
      "cap-prueba-b": { ...base, titulo: "[PRUEBA] Normas APA", facilitador: "Diego Mauricio Peláez", areaId: "area-servicio-investigacion", modalidad: "virtual", inicio: at(0, 10, 30), fin: at(0, 11, 30), cupo: 40, estado: "publicada" },
      "cap-prueba-c": { ...base, titulo: "[PRUEBA] Bases de datos", facilitadorId: "jhon-saa", areaId: "area-servicio-usuario", modalidad: "presencial", lugar: "Piso 2", inicio: at(0, 11), fin: at(0, 13), cupo: 15, estado: "publicada" },
      "cap-prueba-temprano": { ...base, titulo: "[PRUEBA] Club madrugador", facilitadorId: "diego-rosero", areaId: "area-servicio-usuario", modalidad: "presencial", lugar: "Hall", inicio: at(0, 6), fin: at(0, 6, 45), cupo: 10, estado: "publicada" },
      "cap-prueba-manana": { ...base, titulo: "[PRUEBA] Scopus avanzado", descripcion: "Búsquedas y alertas.", facilitadorId: "irlendi", areaId: "", modalidad: "hibrida", lugar: "Sala 3", inicio: at(otro, 15), fin: at(otro, 16), cupo: 2, estado: "publicada" },
      "cap-prueba-borrador": { ...base, titulo: "[PRUEBA] BORRADOR NO VISIBLE", facilitadorId: "maira-vallejo", areaId: "area-servicio-usuario", modalidad: "presencial", inicio: at(0, 14), fin: at(0, 15), cupo: 5, estado: "borrador" },
      "cap-prueba-cancelada": { ...base, titulo: "[PRUEBA] CANCELADA NO VISIBLE", facilitadorId: "maira-vallejo", areaId: "", modalidad: "presencial", inicio: at(0, 15), fin: at(0, 16), cupo: 5, estado: "cancelada" },
    };
    for (const [id, c] of Object.entries(caps)) await store.set("capacitaciones", id, c);
    // Una inscripción (persona ficticia) en la de mañana: el calendario solo debe mostrar el conteo.
    await store.set("inscripciones", "cap-prueba-manana__ficticia", { capId: "cap-prueba-manana", capTitulo: "x", nombre: "Persona Ficticia Prueba", email: "ficticia@demo.uao.edu.co", estado: "inscrito", creadoEn: Date.now() });
    // Evento privado (no sale) y evento de un calendario que el CRAI hace público.
    await store.set("eventos", "ev-prueba-privado", { titulo: "[PRUEBA] EVENTO PRIVADO NO VISIBLE", inicio: at(0, 16), fin: at(0, 17), calendario: "personal", tipo: "evento", recurrencia: "ninguna", notas: "nota interna", participantes: "x@demo.uao.edu.co", propietario: "local" });
    await store.set("calendarios", "institucional", { ...(S.calendarios?.institucional || {}), visibilidad: "publica" });
    await store.set("eventos", "ev-prueba-publico", { titulo: "[PRUEBA] Feria del libro", inicio: at(0, 17), fin: at(0, 18), calendario: "institucional", tipo: "evento", recurrencia: "ninguna", notas: "NOTA INTERNA", participantes: "secreto@demo.uao.edu.co", propietario: "local" });
    return { key, otroKey: new Date(at(otro, 12) - OFF).toISOString().slice(0, 10), wd, at10: at(0, 10) };
  });
  await w(800);

  /* ---- 1. Asesorías: tarjetas reemplazadas, resto intacto ---- */
  const res = await ctx.newPage(); res.on("pageerror", e => errs.push("res: " + String(e).slice(0, 160)));
  await res.goto(RES + "#asesorias"); await w(3500);
  const s1 = await res.evaluate(() => ({
    viejo: !!document.querySelector(".fus-card-serv") || document.body.innerText.includes("Servicios que atiende el área"),
    titulo: document.querySelector("#fus-act h2")?.textContent, elegirEnAct: document.querySelectorAll("#fus-act a, #fus-act button").length && [...document.querySelectorAll("#fus-act a,#fus-act button")].some(x => /Elegir fecha/.test(x.textContent)),
    personas: document.querySelectorAll("#fus-res .fus-card").length, elegirPersonas: [...document.querySelectorAll("#fus-res a")].filter(a => /Elegir fecha/.test(a.textContent)).length,
    filtros: document.querySelectorAll(".fus-filtros select, .fus-filtros input").length, nav: [...document.querySelectorAll("#nav a")].map(a => a.textContent.trim()).join("|"),
    orden: (() => { const r = document.querySelector("#fus-res"), a = document.querySelector("#fus-act"); return r && a && (r.compareDocumentPosition(a) & 4) ? "debajo de las personas" : "otro" })(),
  }));
  ok("V1 tarjetas reemplazadas", !s1.viejo && s1.titulo === "Calendario de actividades" && !s1.elegirEnAct, `título «${s1.titulo}» · tarjetas de servicio: ${s1.viejo ? "SIGUEN" : "no"} · sección ${s1.orden}`);
  ok("V9 resto de Asesorías intacto", s1.personas === 14 && s1.elegirPersonas >= 4 && s1.filtros === 4, `${s1.personas} personas · ${s1.elegirPersonas} «Elegir fecha» en sus tarjetas · ${s1.filtros} filtros · menú ${s1.nav}`);

  /* ---- 2. Semana actual, hoy destacado, posiciones ---- */
  const s2 = await res.evaluate((D) => {
    const st = CRAI_ACTIVIDADES._estado(), dias = [...document.querySelectorAll("[data-act-dia]")].map(x => x.dataset.actDia);
    const col = document.querySelector(`[data-act-col="${D.key}"]`), blq = [...col.querySelectorAll(".fus-act-bloque")];
    const z = blq.find(x => /Zotero/.test(x.textContent));
    const hz = document.querySelector(".fus-act-horas").children.length;
    const primeraHora = document.querySelector(".fus-act-horas div:nth-child(2) span")?.textContent;
    return { vista: st.vista, sel: st.dia, dias, hoyMarcado: document.querySelector(".fus-act-dia.es-hoy")?.dataset.actDia,
      lunesOk: new Date(dias[0] + "T12:00:00Z").getUTCDay() === 1, zTop: z && parseFloat(z.style.top), zH: z && parseFloat(z.style.height),
      textos: [...document.querySelectorAll(".fus-act-bloque b")].map(b => b.textContent), horas: hz, primeraHora,
      lineas: document.querySelectorAll(".fus-act-ahora").length, lineaEnHoy: !!document.querySelector(`.fus-act-col.es-hoy .fus-act-ahora`),
      rango: document.querySelector(".fus-act-rango").textContent };
  }, D);
  ok("V3a abre en la semana actual", s2.vista === "semana" && s2.sel === D.key && s2.dias.length === 7 && s2.lunesOk && s2.dias.includes(D.key), `${s2.dias[0]} (lunes) a ${s2.dias[6]} · seleccionado ${s2.sel} · «${s2.rango}»`);
  ok("V3b hoy destacado", s2.hoyMarcado === D.key, `día destacado: ${s2.hoyMarcado}`);
  /* El tramo empieza a las 6:00 porque hay una actividad a esa hora: 10:00 queda a 4 h × 48 px. */
  ok("V2a bloque en su hora", s2.zTop === 192 && Math.abs(s2.zH - 94) <= 1, `Zotero 10:00–12:00 → top ${s2.zTop}px, alto ${s2.zH}px (esperado 192 y 94)`);
  ok("V2b tramo ampliado a 6 a. m.", s2.primeraHora === "7 a. m.", `la cuadrícula empieza a las 6 (primera etiqueta visible: ${s2.primeraHora}) · ${s2.horas} horas`);
  const ahoraMin = await res.evaluate(() => { const OFF = 5 * 3600e3; return Math.round(((Date.now() - OFF) % 864e5) / 60e3) });
  const dentro = ahoraMin >= 360 && ahoraMin <= 1260;
  ok("V3c línea de hora actual solo en hoy", dentro ? (s2.lineas === 1 && s2.lineaEnHoy) : s2.lineas === 0, dentro ? `${s2.lineas} línea, en la columna de hoy` : `fuera del tramo (min ${ahoraMin}): ${s2.lineas} líneas`);
  ok("V2c solo lo publicado", !s2.textos.some(t => /NO VISIBLE/.test(t)) && s2.textos.some(t => /Feria del libro/.test(t)),
    `visibles: ${s2.textos.join(" · ")}`);

  /* ---- 3. Simultáneas legibles ---- */
  const s3 = await res.evaluate((k) => {
    const r = [...document.querySelectorAll(`[data-act-col="${k}"] .fus-act-bloque`)].filter(x => /Zotero|APA|Bases/.test(x.textContent)).map(x => x.getBoundingClientRect());
    let choque = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
      const ox = Math.min(r[i].right, r[j].right) - Math.max(r[i].left, r[j].left), oy = Math.min(r[i].bottom, r[j].bottom) - Math.max(r[i].top, r[j].top);
      if (ox > 0.5 && oy > 0.5) choque++; }
    return { n: r.length, choque, anchos: r.map(x => Math.round(x.width)) };
  }, D.key);
  ok("V5 simultáneas sin taparse", s3.n === 3 && s3.choque === 0 && s3.anchos.every(x => x >= 40), `${s3.n} actividades a la vez · ${s3.choque} cruces · anchos ${s3.anchos.join(", ")} px`);

  /* ---- 4. Agenda del día y selección ---- */
  const ag = () => res.evaluate(() => ({ h: document.querySelector(".fus-act-agenda h3")?.textContent, items: [...document.querySelectorAll(".fus-act-item")].map(x => x.innerText.replace(/\s+/g, " ")), vacio: document.querySelector(".fus-act-vacio")?.textContent }));
  const a1 = await ag();
  const horasOrden = a1.items.map(t => t.split(" ")[0]);
  ok("V4a agenda de hoy al entrar", a1.items.length === 5 && /Zotero/.test(a1.items[1]) && /Feria/.test(a1.items[4]), `«${a1.h}» · ${a1.items.length} actividades en orden: ${horasOrden.join(", ")}`);
  ok("V4b datos de cada actividad", /10:00 a\. m\..*12:00 p\. m\..*Zotero.*Servicios para el aprendizaje.*Presencial.*Sala de formación.*Maira Isabel Vallejo/.test(a1.items[1]), a1.items[1]);
  await res.click(`[data-act-dia="${D.otroKey}"]`); await w(300);
  const a2 = await ag();
  ok("V4c seleccionar otro día actualiza", a2.items.length === 1 && /Scopus/.test(a2.items[0]), `«${a2.h}» → ${a2.items.join(" | ")}`);
  const vac = await res.evaluate((D) => { const ks = [...document.querySelectorAll("[data-act-dia]")].map(x => x.dataset.actDia).filter(k => k !== D.key && k !== D.otroKey); return ks[0] }, D);
  await res.click(`[data-act-dia="${vac}"]`); await w(300);
  const a3 = await ag();
  ok("V4d día sin actividades", a3.vacio === "No hay actividades programadas para este día" && !a3.items.length, `${vac}: «${a3.vacio}»`);

  /* ---- 5. Navegación: Hoy, anterior/siguiente, Semana/Día, teclado ---- */
  const rango = () => res.evaluate(() => ({ r: document.querySelector(".fus-act-rango").textContent, dias: [...document.querySelectorAll("[data-act-dia]")].map(x => x.dataset.actDia) }));
  await res.click('[data-act-nav="1"]'); await w(300); const n1 = await rango();
  await res.click('[data-act-nav="-1"]'); await res.click('[data-act-nav="-1"]'); await w(300); const n2 = await rango();
  await res.click('[data-act-nav="hoy"]'); await w(300); const n3 = await rango(); const st3 = await res.evaluate(() => CRAI_ACTIVIDADES._estado().dia);
  const sumar = (k, n) => new Date(Date.parse(k + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  ok("V3d semana siguiente y anterior", n1.dias[0] === sumar(s2.dias[0], 7) && n2.dias[0] === sumar(s2.dias[0], -7), `${n1.r} · ${n2.r}`);
  ok("V3e botón Hoy", n3.dias[0] === s2.dias[0] && st3 === D.key, `vuelve a ${n3.r}, día ${st3}`);
  await res.click('[data-act-vista="dia"]'); await w(300); const d1 = await rango();
  await res.click('[data-act-nav="1"]'); await w(300); const d2 = await rango();
  ok("V3f vista Día y su navegación", d1.dias.length === 1 && d1.dias[0] === D.key && d2.dias[0] === sumar(D.key, 1), `Día: ${d1.r} → siguiente: ${d2.r}`);
  await res.click('[data-act-vista="semana"]'); await res.click('[data-act-nav="hoy"]'); await w(300);
  await res.focus(`[data-act-dia="${D.key}"]`); await res.keyboard.press("ArrowRight"); await w(200);
  const kb = await res.evaluate(() => ({ dia: CRAI_ACTIVIDADES._estado().dia, foco: document.activeElement?.dataset?.actDia, outline: getComputedStyle(document.activeElement).outlineStyle }));
  ok("V8a teclado y foco visible", kb.dia === sumar(D.key, 1) && kb.foco === kb.dia && kb.outline !== "none", `→ ${kb.dia}, foco en ${kb.foco}, contorno ${kb.outline}`);
  await res.click('[data-act-nav="hoy"]'); await w(300);

  /* ---- 6. Detalle y acción existente ---- */
  await res.click(`[data-act-col="${D.otroKey}"] .fus-act-bloque`); await w(400);
  const dt = await res.evaluate(() => { const d = document.getElementById("fus-act-dlg"); return { open: d?.open, txt: d?.innerText.replace(/\s+/g, " "), foto: d?.querySelector(".fus-act-quien img")?.getAttribute("src"), href: d?.querySelector(".fus-act-acc a")?.getAttribute("href") } });
  ok("V6a detalle completo", dt.open && /Scopus avanzado/.test(dt.txt) && /Búsquedas y alertas/.test(dt.txt) && /Irlendy Ruiz/.test(dt.txt) && /Híbrida · Sala 3/.test(dt.txt) && /Quedan? 1 cupo de 2/.test(dt.txt), dt.txt.slice(0, 230));
  ok("V6b foto del responsable", /fotos\/eq-irlendy-ruiz-web\.jpg$/.test(dt.foto || ""), `foto: ${dt.foto}`);
  ok("V6c sin datos de asistentes", !/Ficticia|ficticia@/.test(dt.txt), "el detalle no muestra quién se inscribió");
  await res.keyboard.press("Escape"); await w(200);
  await res.click(`[data-act-col="${D.key}"] .fus-act-bloque:has-text("Feria")`); await w(300);
  const ev = await res.evaluate(() => document.getElementById("fus-act-dlg").innerText);
  ok("V6d evento público sin datos internos", /Feria del libro/.test(ev) && !/NOTA INTERNA|secreto@/.test(ev) && !/Inscribirme/.test(ev), "sin notas, participantes ni botón de inscripción");
  await res.keyboard.press("Escape"); await w(200);
  ok("V6e enlace a la inscripción existente", dt.href === "../calendario/index.html#inscripciones-cap-prueba-manana", dt.href);

  /* Sin sesión: al confirmar pide ingresar; con Valentina se inscribe. */
  const ins = await ctx.newPage(); ins.on("pageerror", e => errs.push("ins: " + String(e).slice(0, 160)));
  await ins.goto(RES + "#salir"); await w(1000);
  await ins.goto(CAL + "#inscripciones-cap-prueba-manana"); await w(3500);
  const f0 = await ins.evaluate(() => ({ h1: document.querySelector("main h1")?.textContent, form: !!document.querySelector('form[data-form="sc-inscribir"]') }));
  ok("V6f abre el formulario de esa actividad", f0.form && /Scopus avanzado/.test(f0.h1 || ""), `«${f0.h1}»`);
  await ins.fill('form[data-form="sc-inscribir"] [name="nombre"]', "Sin Cuenta Prueba").catch(() => {});
  await ins.fill('form[data-form="sc-inscribir"] [name="email"]', "sincuenta@demo.uao.edu.co").catch(() => {});
  await llenarInscripcion(ins);
  await ins.click('form[data-form="sc-inscribir"] button[type="submit"]'); await w(2000);
  ok("V6g sin sesión pide ingresar", /reserva\/index\.html#ingresar/.test(ins.url()), ins.url().replace(B, ""));
  await ins.fill('#fusIngreso [name="correo"]', "valentina.gomez@demo.uao.edu.co"); await ins.fill('#fusIngreso [name="clave"]', CL);
  await ins.click('#fusIngreso button[type="submit"]'); await w(4000);
  const f1 = await ins.evaluate(() => { const f = document.querySelector('form[data-form="sc-inscribir"]'); return { url: location.hash, n: f?.nombre?.value, e: f?.email?.value } });
  ok("V6h vuelve con sus datos", f1.url === "#inscripciones-cap-prueba-manana" && f1.e === "valentina.gomez@demo.uao.edu.co", `${f1.url} · ${f1.n} · ${f1.e}`);
  await llenarInscripcion(ins);
  await ins.click('form[data-form="sc-inscribir"] button[type="submit"]'); await w(2500);
  const f2 = await ins.evaluate(() => document.querySelector("main h1")?.textContent);
  ok("V6i inscripción con el flujo existente", /Tu cupo está confirmado/.test(f2 || ""), `«${f2}»`);
  await ins.close();

  /* ---- 7. Cambios administrativos se reflejan (otra pestaña, sin recargar) ----
   * La prueba de inscripción cerró la sesión de Laura (mismo navegador): vuelve. */
  await adm.evaluate(c => CRAI_CUENTAS.ingresar("laura.mendez@demo.uao.edu.co", c), CL); await adm.reload(); await w(3500);
  await adm.evaluate(async () => { await store.update("capacitaciones", "cap-prueba-a", { titulo: "[PRUEBA] Taller de Zotero (sala cambiada)", lugar: "Auditorio" }) });
  await w(1500);
  const s7 = await res.evaluate(() => [...document.querySelectorAll(".fus-act-item")].map(x => x.innerText.replace(/\s+/g, " ")).find(t => /Zotero/.test(t)) || "");
  await res.click(`[data-act-col="${D.otroKey}"] .fus-act-bloque`); await w(300);
  const cup = await res.evaluate(() => (document.getElementById("fus-act-dlg").innerText.match(/Cupos.*\n?.*/) || [""])[0].replace(/\s+/g, " "));
  await res.keyboard.press("Escape");
  ok("V7a edición del admin sin recargar", /sala cambiada/.test(s7) && /Auditorio/.test(s7), s7);
  ok("V7b cupos al día tras inscribirse", /agotados.*lista de espera/i.test(cup), cup);

  /* ---- 8. Filtros de la página ---- */
  await res.selectOption("#fus-f-area", "area-servicio-investigacion"); await w(400);
  const fa = await res.evaluate(() => [...document.querySelectorAll(".fus-act-bloque b")].map(b => b.textContent));
  await res.selectOption("#fus-f-area", ""); await res.selectOption("#fus-f-pers", "eq-jhon-saa"); await w(400);
  const fp = await res.evaluate(() => [...document.querySelectorAll(".fus-act-bloque b")].map(b => b.textContent));
  await res.selectOption("#fus-f-pers", "eq-diego-pelaez"); await w(400);
  const fp2 = await res.evaluate(() => [...document.querySelectorAll(".fus-act-bloque b")].map(b => b.textContent));
  await res.selectOption("#fus-f-pers", ""); await res.selectOption("#fus-f-serv", { index: 1 }); await w(400);
  const fs = await res.evaluate(() => ({ nota: document.querySelector(".fus-act-nota")?.textContent || "", n: document.querySelectorAll(".fus-act-bloque").length }));
  await res.click("#fus-f-limpiar"); await w(800);
  ok("V8b filtro por área", fa.length === 1 && /APA/.test(fa[0]), `Servicio de investigación → ${fa.join(", ")}`);
  ok("V8c filtro por funcionario", fp.length === 1 && /Bases de datos/.test(fp[0]) && fp2.length === 1 && /APA/.test(fp2[0]), `Jhon → ${fp.join(", ")} · Diego Mauricio Peláez (escrito a mano) → ${fp2.join(", ")}`);
  ok("V8d servicio no filtra actividades y lo dice", /no aplica/.test(fs.nota) && fs.n > 0, fs.nota);

  /* ---- 9. Error con reintento ---- */
  await res.evaluate(() => { window.__act0 = CRAI_PUENTE.actividades; CRAI_PUENTE.actividades = () => { throw new Error("Prueba de error.") }; CRAI_ACTIVIDADES.filtrar({}) }); await w(300);
  const e1 = await res.evaluate(() => ({ alerta: document.querySelector(".fus-act-err")?.innerText.replace(/\s+/g, " "), boton: !!document.querySelector("[data-act-reintentar]") }));
  await res.evaluate(() => { CRAI_PUENTE.actividades = window.__act0 }); await res.click("[data-act-reintentar]"); await w(20);
  const carga = await res.evaluate(() => document.querySelector(".fus-act-estado")?.innerText || "");
  await w(600);
  const e2 = await res.evaluate(() => document.querySelectorAll(".fus-act-bloque").length);
  ok("V8e error, carga y reintento", e1.boton && /Prueba de error/.test(e1.alerta) && /Cargando actividades/.test(carga) && e2 > 0, `«${e1.alerta}» → «${carga}» → ${e2} actividades`);

  /* ---- 10. Tema oscuro: contraste del texto de los bloques ---- */
  const contraste = (p) => p.evaluate(() => {
    const lum = c => { const m = c.match(/\d+(\.\d+)?/g).map(Number); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]) };
    const rat = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) };
    const bl = document.querySelector(".fus-act-bloque"), it = document.querySelector(".fus-act-item"), seg = document.querySelector('.fus-act-seg [aria-pressed="true"]'), hoyB = document.querySelector(".fus-act-dia.es-hoy b");
    return { bloque: rat(getComputedStyle(bl.querySelector("b")).color, getComputedStyle(bl).backgroundColor).toFixed(2),
      item: rat(getComputedStyle(it).color, getComputedStyle(it).backgroundColor).toFixed(2),
      seg: rat(getComputedStyle(seg).color, getComputedStyle(seg).backgroundColor).toFixed(2),
      hoy: rat(getComputedStyle(hoyB).color, getComputedStyle(hoyB).backgroundColor).toFixed(2) };
  });
  const cClaro = await contraste(res);
  await res.evaluate(() => { document.documentElement.dataset.theme = "dark" }); await w(300);
  const cOsc = await contraste(res);
  await res.evaluate(() => document.querySelector("#fus-act").scrollIntoView()); await w(200);
  await res.screenshot({ path: "cap/act-oscuro.png" });
  await res.evaluate(() => { document.documentElement.dataset.theme = "light" }); await w(200);
  await res.evaluate(() => document.querySelector("#fus-act").scrollIntoView()); await w(200);
  await res.screenshot({ path: "cap/act-claro.png" });
  const okC = c => +c.bloque >= 4.5 && +c.item >= 4.5 && +c.seg >= 4.5 && +c.hoy >= 4.5;
  ok("V8f contraste en ambos temas", okC(cClaro) && okC(cOsc), `claro ${JSON.stringify(cClaro)} · oscuro ${JSON.stringify(cOsc)}`);

  /* ---- 11. Móvil: vista Día y sin desbordar ---- */
  const m = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
  m.on("pageerror", e => errs.push("movil: " + String(e).slice(0, 160)));
  /* El celular es otro navegador, con sus propios datos: se crea una actividad de hoy. */
  await m.goto(CAL); await w(3500);
  await m.evaluate(async () => {
    const OFF = 5 * 3600e3, key = new Date(Date.now() - OFF).toISOString().slice(0, 10), d0 = Date.parse(key + "T00:00:00Z") + OFF;
    await store.set("capacitaciones", "cap-prueba-movil", { titulo: "[PRUEBA] Taller en celular", descripcion: "", facilitadorId: "maira-vallejo", facilitador: "", areaId: "area-servicio-usuario", modalidad: "presencial", lugar: "Sala 1", espacioId: "", enlace: "", inicio: d0 + 9 * 3600e3, fin: d0 + 10 * 3600e3, cupo: 10, listaEspera: true, inscripcionHasta: null, publico: "", estado: "publicada", constancia: true, creadoEn: Date.now() });
  }); await w(600);
  await m.goto(RES + "#asesorias"); await w(3500);
  await m.evaluate(() => document.querySelector("#fus-act").scrollIntoView()); await w(300);
  const sm = await m.evaluate(() => ({ vista: CRAI_ACTIVIDADES._estado().vista, cols: document.querySelectorAll("[data-act-col]").length, exceso: document.documentElement.scrollWidth - document.documentElement.clientWidth, agenda: document.querySelectorAll(".fus-act-item").length }));
  await m.screenshot({ path: "cap/act-movil.png" });
  ok("V8g móvil prioriza la vista Día", sm.vista === "dia" && sm.cols === 1 && sm.exceso === 0 && sm.agenda === 1, `vista ${sm.vista}, ${sm.cols} columna, exceso ${sm.exceso}px, agenda con ${sm.agenda}`);

  /* ---- 12. Áreas: solo dos ---- */
  const ar = await res.evaluate(() => [...document.querySelectorAll("#fus-f-area option")].slice(1).map(o => o.textContent));
  ok("A-1 solo las dos áreas en Reserva", ar.join("|") === "Servicios para el aprendizaje|Servicio de investigación", ar.join(", "));
  /* Migración: un navegador con la siembra v5 tenía las cuatro áreas. Al
   * abrir el Calendario, las tres que ya no se usan quedan inactivas. */
  await adm.evaluate(() => {
    const o = JSON.parse(localStorage.getItem("crai-datos"));
    const v = (id, nombre) => ({ nombre, orden: 2, activo: true, origen: "encargo-2026-12-09", servicios: ["cine-foro"], profesionales: [] });
    o.areas["area-desarrollo-colecciones"] = v("area-desarrollo-colecciones", "Desarrollo de colecciones");
    o.areas["area-servicios-especiales"] = v("area-servicios-especiales", "Servicios especiales");
    o.areas["area-cultural"] = v("area-cultural", "BREAK cultural");
    o.areas["area-servicio-usuario"].nombre = "Servicio al usuario";
    o.config.semillaCRAI = { version: 5 };
    localStorage.setItem("crai-datos", JSON.stringify(o));
  });
  await adm.reload(); await w(3500);
  const arC = await adm.evaluate(() => ({ activas: areasArr().map(a => a.nombre), inactivas: Object.entries(S.areas).filter(([, a]) => a.activo === false).map(([id, a]) => id + (a.servicios.length ? "(con servicios)" : "")).sort(), todas: Object.keys(S.areas).length }));
  ok("A-2 migración: dos activas, tres retiradas", arC.activas.join("|") === "Servicios para el aprendizaje|Servicio de investigación" && arC.inactivas.join(",") === "area-cultural,area-desarrollo-colecciones,area-servicios-especiales",
    `activas: ${arC.activas.join(", ")} · inactivas (siguen guardadas, ${arC.todas} en total): ${arC.inactivas.join(", ")}`);
  await res.selectOption("#fus-f-area", "area-servicio-investigacion"); await w(300);
  const inv = await res.evaluate(() => [...document.querySelectorAll("#fus-res .fus-card h3")].map(h => h.textContent));
  await res.click("#fus-f-limpiar"); await w(300);
  ok("A-3 cada persona en el área de su cargo", inv.join("|") === "Diego Mauricio Peláez|Ulises Enrique Rebolledo|Yeimi Marín", `Servicio de investigación: ${inv.join(", ")}`);

  /* ---- 13. Fotos en administración del Calendario ---- */
  await adm.goto(CAL + "#calendario"); await w(2500);
  const fa1 = await adm.evaluate(() => ({ li: document.querySelectorAll(".ubic-lista li").length, img: [...document.querySelectorAll(".ubic-lista li .fus-av img")].filter(i => i.complete && i.naturalWidth > 0).length }));
  await adm.screenshot({ path: "cap/adm-mi-calendario.png" });
  await adm.goto(CAL + "#enrutamiento"); await w(2000); await adm.click("text=Áreas y profesionales"); await w(1500);
  const fa2 = await adm.evaluate(() => ({ profs: [...document.querySelectorAll(".fus-prof")].map(p => p.textContent.trim()), img: document.querySelectorAll(".fus-prof img").length,
    areas: [...document.querySelectorAll("#main h3, #main h2")].map(h => h.textContent.trim()).filter(t => /Servicio|BREAK|colecciones|especiales/.test(t)) }));
  await adm.screenshot({ path: "cap/adm-areas.png" });
  ok("F-1 fotos en «Mi calendario»", fa1.li === 14 && fa1.img === 14, `${fa1.img} fotos en ${fa1.li} integrantes`);
  ok("F-2 fotos en «Áreas y profesionales»", fa2.img >= 3 && fa2.profs.length === fa2.img, `${fa2.img} fotos: ${fa2.profs.join(", ")} · áreas: ${fa2.areas.join(", ")}`);

  /* ---- 14. Agenda pública del Calendario sin borradores ---- */
  await adm.goto(CAL + "#calendario-publico"); await w(2000);
  const pubTxt = await adm.evaluate(() => document.querySelector("main").innerText);
  ok("P-1 agenda pública sin borradores", !/BORRADOR NO VISIBLE|CANCELADA NO VISIBLE|PRIVADO/.test(pubTxt) && /Scopus avanzado/.test(pubTxt), "solo capacitaciones publicadas y eventos públicos");

  ok("Z sin errores de página", !errs.length, errs.length ? errs.slice(0, 3).join(" | ") : "0 errores");
  const pasan = R.filter(r => r.c).length;
  console.log(`==== ${pasan} de ${R.length} pasan ====`);
  if (pasan < R.length) console.log("FALLAN: " + R.filter(r => !r.c).map(r => r.i).join(", "));
  await b.close();
})();
