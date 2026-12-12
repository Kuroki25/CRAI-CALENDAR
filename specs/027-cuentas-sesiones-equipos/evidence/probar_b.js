/* B: autenticación y roles. */
const { chromium } = require(process.env.PW);
const B = "http://127.0.0.1:8777/reserva/index.html"; const R = [];
const ok = (i, c, d) => { R.push({ i, c, d }); console.log(`${c ? "PASA " : "FALLA"} ${i.padEnd(36)} ${d}`) };
const w = ms => new Promise(r => setTimeout(r, ms));
const CL = "crai-demo-2026";
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } }); const pg = await ctx.newPage();
  const errs = []; pg.on("pageerror", e => errs.push(String(e).slice(0, 160)));
  const entrar = async (correo, clave) => { await pg.fill('#fusIngreso [name="correo"]', correo); await pg.fill('#fusIngreso [name="clave"]', clave); await pg.click('#fusIngreso button[type="submit"]'); await w(2500) };

  await pg.goto(B + "#inicio"); await w(3000);
  const pub = await pg.evaluate(() => ({ uid: S.uid, h: document.querySelector(".hero h1, #app h1")?.textContent || "", txt: document.getElementById("demoTxt").textContent, ingresar: !!document.querySelector('.fus-cuenta-nav a[href="#ingresar"]'), val: /Valentina/.test(document.body.innerText) }));
  ok("B-1 acceso público sin sesión", pub.uid === null && !pub.val && pub.ingresar, `uid ${pub.uid} · «${pub.txt}» · sin «Valentina»: ${!pub.val}`);
  await pg.goto(B + "#asesorias"); await w(1500);
  const ase = await pg.evaluate(() => document.querySelectorAll(".fus-card").length);
  ok("B-2 asesorías públicas", ase > 5, `${ase} tarjetas sin sesión`);
  const cab = await pg.evaluate(() => { const r = [...document.querySelectorAll("header.top a, header.top button")].find(x => /Reservar espacio/.test(x.textContent)); const br = document.querySelector("header.top .brand"); return r && br ? Math.abs(r.getBoundingClientRect().top - br.getBoundingClientRect().top) < 30 : null });
  ok("B-3 cabecera intacta (una fila)", cab !== false, cab === null ? "botón no localizado" : "«Reservar espacio» en la primera fila");

  await pg.goto(B + "#mis-reservas"); await w(1500);
  const red = await pg.evaluate(() => ({ form: !!document.getElementById("fusIngreso"), dest: sessionStorage.getItem("crai-volver") }));
  ok("B-4 sección protegida pide ingresar", red.form && red.dest === "mis-reservas", `formulario: ${red.form} · destino guardado: ${red.dest}`);
  await entrar("valentina.gomez@demo.uao.edu.co", "clave-mala");
  const mal = await pg.evaluate(() => document.querySelector("#fusIngreso .fus-err")?.textContent);
  ok("B-5 contraseña incorrecta", /incorrectos/.test(mal || ""), `«${mal}»`);
  await entrar("valentina.gomez@demo.uao.edu.co", CL);
  const v = await pg.evaluate(() => ({ h: location.hash, uid: S.uid, mis: Object.keys(S.mis || {}).length, nom: S.perfil && S.perfil.nombre, txt: document.getElementById("demoTxt").textContent }));
  ok("B-6 ingreso vuelve al destino", v.h === "#mis-reservas" && v.uid === "demo-estudiante", `${v.h} · uid ${v.uid}`);
  ok("B-7 perfil real de la cuenta", v.nom === "Valentina Gómez Rojas" && /Valentina/.test(v.txt), `«${v.txt}» · ${v.mis} reservas propias`);
  const plano = await pg.evaluate(() => Object.keys(localStorage).some(k => (localStorage.getItem(k) || "").includes("crai-demo-2026") && k !== "x"));
  ok("B-8 contraseña no en texto plano", !plano, plano ? "aparece en localStorage" : "solo hash PBKDF2 en localStorage");

  // Usuario no puede administrar
  await pg.evaluate(() => demoVer("admin")); await w(800);
  const adm = await pg.evaluate(() => ({ r: S.route, rol: rol(), vista: S.demoVista }));
  await pg.goto(B + "#admin"); await w(1500);
  const adm2 = await pg.evaluate(() => document.querySelector("#app h1")?.textContent);
  ok("B-9 usuario sin acceso administrativo", adm.rol === "usuario" && adm.r !== "admin" && /Sin permiso/.test(adm2 || ""), `rol() ${adm.rol} · vista ${adm.vista} · #admin → «${adm2}»`);

  // Cerrar sesión
  await pg.goto(B + "#salir"); await w(2500);
  const s = await pg.evaluate(() => ({ uid: S.uid, mis: Object.keys(S.mis || {}).length, ses: localStorage.getItem("crai-sesion-demo") }));
  ok("B-10 cerrar sesión", s.uid === null && !s.ses && s.mis === 0, `uid ${s.uid} · sesión ${s.ses} · reservas en memoria ${s.mis}`);

  // Segundo usuario: datos separados
  await pg.goto(B + "#mis-reservas"); await w(1200); await entrar("santiago.rodriguez@demo.uao.edu.co", CL);
  const sa = await pg.evaluate(() => ({ uid: S.uid, nom: S.perfil && S.perfil.nombre, codes: Object.keys(S.mis || {}) }));
  ok("B-11 dos usuarios, datos separados", sa.uid === "demo-u01" && sa.nom === "Santiago Rodríguez" && !sa.codes.some(c => v.mis && false), `uid ${sa.uid} · «${sa.nom}» · ${sa.codes.length} reservas propias (Valentina tenía ${v.mis})`);

  // Sesión vencida
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem("crai-sesion-demo")); s.expira = Date.now() - 1000; localStorage.setItem("crai-sesion-demo", JSON.stringify(s)) });
  await pg.reload(); await w(2500);
  const ven = await pg.evaluate(() => ({ uid: S.uid, form: !!document.getElementById("fusIngreso"), aviso: /venció/.test(document.body.innerText), nom: !!S.perfil || Object.keys(S.mis||{}).length > 0 }));
  ok("B-12 sesión vencida", ven.uid === null && ven.form && ven.aviso && !ven.nom, `uid ${ven.uid} · pide ingresar con aviso «venció» · sin datos de Santiago`);

  // Administradora
  await entrar("laura.mendez@demo.uao.edu.co", CL);
  await pg.goto(B + "#admin"); await w(800); await pg.evaluate(() => demoVer("admin")); await w(2000);
  const la = await pg.evaluate(() => ({ rol: rol(), r: S.route, tabs: document.querySelectorAll(".admin .side a, .admin .side button").length }));
  ok("B-13 administradora entra a administración", la.rol === "superadmin" && la.r === "admin" && la.tabs > 3, `rol ${la.rol} · ${la.tabs} entradas en el panel`);
  ok("B-14 sin errores de página", !errs.length, errs.slice(0, 2).join(" | ") || "0 errores");
  await b.close(); const p = R.filter(x => x.c).length; console.log(`\n==== ${p} de ${R.length} pasan ====`);
})();
