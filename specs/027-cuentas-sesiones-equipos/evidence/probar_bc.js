/* B (Calendario) + H (asesoría ligada) + F (invitación/activación). */
const { chromium } = require(process.env.PW);
const H = "http://127.0.0.1:8777"; const RES = H + "/reserva/index.html", CAL = H + "/calendario/index.html";
const R = []; const ok = (i, c, d) => { R.push({ i, c, d }); console.log(`${c ? "PASA " : "FALLA"} ${i.padEnd(38)} ${d}`) };
const w = ms => new Promise(r => setTimeout(r, ms)); const CL = "crai-demo-2026";
async function entrar(pg, correo, clave) {
  await pg.goto(RES + "#ingresar"); await w(1800);
  await pg.fill('#fusIngreso [name="correo"]', correo); await pg.fill('#fusIngreso [name="clave"]', clave);
  await pg.click('#fusIngreso button[type="submit"]'); await w(2500);
}
async function salir(pg) { await pg.goto(RES + "#salir"); await w(1500) }
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } }); const pg = await ctx.newPage();
  const errs = []; pg.on("pageerror", e => errs.push(String(e).slice(0, 160)));
  pg.on("dialog", d => d.dismiss());
  // Omitir el asistente de bienvenida, como haría una persona.
  await pg.goto(CAL); await w(3000); await pg.evaluate(() => savePriv({ ...PRIV, asistenteOmitido: true })); await w(300);

  await pg.goto(CAL + "#inicio"); await w(2500);
  const c0 = await pg.evaluate(() => ({ cer: !!document.querySelector(".fus-cerrojo"), txt: document.querySelector(".fus-cerrojo")?.innerText || "" }));
  ok("BC-1 panel sin sesión: cerrado", c0.cer && /Ingresa/.test(c0.txt), c0.cer ? "muestra aviso para ingresar" : "panel visible sin sesión");
  await pg.goto(CAL + "#reservar-de-cero-a-codigo"); await w(2000);
  const c1 = await pg.evaluate(() => ({ cer: !!document.querySelector(".fus-cerrojo"), pub: document.body.classList.contains("publico") }));
  ok("BC-2 página pública abierta", !c1.cer, `cerrojo: ${c1.cer} · clase publico: ${c1.pub}`);

  // Agendar sin sesión → pide ingresar
  const sin = await pg.evaluate(async () => { try { await crearReserva({ ...S.tipos["de-cero-a-codigo"], id: "de-cero-a-codigo" }, Date.now() + 864e5, { nombre: "x", email: "x@x.co" }); return "creó" } catch (e) { return e.message } });
  await w(1500);
  ok("BC-3 agendar sin sesión exige ingresar", /Ingresa/.test(sin) && /reserva\/index\.html#ingresar/.test(pg.url()), `«${sin}» → ${pg.url().replace(H, "")}`);

  // Valentina agenda
  await entrar(pg, "valentina.gomez@demo.uao.edu.co", CL);
  await pg.goto(CAL + "#reservar-de-cero-a-codigo"); await w(2500);
  const pre = await pg.evaluate(() => ({ n: document.querySelector('input[name="nombre"]')?.value, e: document.querySelector('input[name="email"]')?.value }));
  const ag = await pg.evaluate(async () => {
    const T = { ...S.tipos["de-cero-a-codigo"], id: "de-cero-a-codigo" }; let slot = null;
    for (let d = 1; d <= 20 && !slot; d++) { const l = slotsDia(T, dkey(Date.now() + d * 864e5), null) || []; if (l.length) slot = l[0] }
    const r = await crearReserva(T, slot, { nombre: "Valentina Gómez Rojas", email: "valentina.gomez@demo.uao.edu.co", tipoUsuario: "estudiante" });
    await new Promise(x => setTimeout(x, 600));
    let doble = ""; try { await crearReserva(T, slot, { nombre: "Otra", email: "otra@demo.uao.edu.co" }) } catch (e) { doble = e.message }
    return { id: r.id, cu: S.reservas[r.id].cuentaUid, slot, doble };
  });
  ok("BC-4 asesoría ligada a la cuenta", ag.cu === "demo-estudiante", `reserva ${ag.id} · cuentaUid ${ag.cu} · formulario precargado: ${pre.e || "(sin formulario visible)"}`);
  ok("BC-5 evita doble reserva", /no está disponible|ocup/i.test(ag.doble), `segundo intento mismo horario → «${ag.doble}»`);
  await pg.goto(RES + "#mis-reservas"); await w(2500);
  const mis = await pg.evaluate(() => document.querySelector(".fus-mis-ase")?.innerText || "");
  ok("BC-6 aparece en Mis reservas", /De cero a c/.test(mis), mis.split("\n").slice(0, 2).join(" · "));
  await pg.goto(CAL + "#inicio"); await w(2000);
  const cu = await pg.evaluate(() => ({ cer: !!document.querySelector(".fus-cerrojo"), txt: document.querySelector(".fus-cerrojo")?.innerText || "" }));
  ok("BC-7 usuario no entra al panel", cu.cer && /no tiene acceso/.test(cu.txt), cu.txt.split("\n")[1] || "");
  await salir(pg);

  // Santiago no ve la asesoría de Valentina
  await entrar(pg, "santiago.rodriguez@demo.uao.edu.co", CL);
  await pg.goto(RES + "#mis-reservas"); await w(2500);
  const mis2 = await pg.evaluate(() => document.querySelector(".fus-mis-ase")?.innerText || "");
  ok("BC-8 otra cuenta no la ve", !/De cero a c/.test(mis2), mis2.split("\n").slice(0, 2).join(" · "));
  await salir(pg);

  // Funcionario
  await entrar(pg, "carlos.rios@demo.uao.edu.co", CL);
  await pg.goto(CAL + "#inicio"); await w(3500);
  const fu = await pg.evaluate(() => ({ cer: !!document.querySelector(".fus-cerrojo"), adm: ES_ADMIN }));
  ok("BC-9 funcionario: panel sin administración", !fu.cer && fu.adm === false, `cerrojo ${fu.cer} · ES_ADMIN ${fu.adm}`);
  await salir(pg);

  // Admin + invitación
  await entrar(pg, "laura.mendez@demo.uao.edu.co", CL);
  await pg.goto(CAL + "#equipos"); await w(3500);
  const la = await pg.evaluate(() => ES_ADMIN);
  await pg.evaluate(() => store.update("equipo", "eq-diego-pelaez", { email: "diego.pelaez@demo.uao.edu.co" })); await w(600);
  await pg.evaluate(() => A["eq-invitar"]({ dataset: { id: "eq-diego-pelaez" } })); await w(500);
  const inv = await pg.evaluate(() => ({ txt: document.querySelector(".ia")?.textContent || "", enviado: /correo enviado/i.test(document.body.innerText) }));
  const link = (inv.txt.match(/https?:\/\/\S+/) || [""])[0];
  ok("BC-10 administradora y enlace de invitación", la === true && /#activar=[0-9a-f]{24}$/.test(link) && !inv.enviado, `ES_ADMIN ${la} · ${link.replace(H, "")}`);
  await salir(pg);

  // Activación por la persona invitada
  const ctx2 = await b.newContext(); const p2 = await ctx2.newPage(); p2.on("pageerror", e => errs.push(String(e).slice(0, 160)));
  // mismo navegador = mismo almacenamiento; copiamos el estado del prototipo
  const ls = await pg.evaluate(() => JSON.stringify(localStorage));
  await p2.goto(RES); await p2.evaluate(s => { const o = JSON.parse(s); for (const k in o) localStorage.setItem(k, o[k]) }, ls);
  await p2.goto(link); await w(2000);
  await p2.fill('#fusActivar [name="c1"]', "clave-de-diego-123"); await p2.fill('#fusActivar [name="c2"]', "clave-de-diego-123");
  await p2.click('#fusActivar button[type="submit"]'); await w(4500);
  const act = await p2.evaluate(() => ({ url: location.hash, h1: document.querySelector("#vista h1, main h1")?.textContent, pf: Object.values(S.perfiles).filter(p => p.equipoId === "eq-diego-pelaez").map(p => p.pendienteConfirmacion) }));
  ok("BC-11 activa y confirma su propio perfil", /confirmado/.test(act.h1 || "") && act.pf.length === 1 && act.pf[0] === false, `${act.url} · «${act.h1}» · pendiente: ${act.pf}`);
  await p2.goto(link); await w(1500);
  const re = await p2.evaluate(() => document.querySelector("#app .lead")?.textContent);
  ok("BC-12 invitación de un solo uso", /ya se usó/.test(re || ""), `«${re}»`);
  ok("BC-13 sin errores de página", !errs.length, errs.slice(0, 2).join(" | ") || "0 errores");
  await b.close(); const p = R.filter(x => x.c).length; console.log(`\n==== ${p} de ${R.length} pasan ====`);
})();
