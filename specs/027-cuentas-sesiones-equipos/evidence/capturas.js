const { chromium } = require(process.env.PW);
const H = "http://127.0.0.1:8777"; const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } }); const pg = await ctx.newPage();
    pg.on("pageerror", e => errs.push(tema + ": " + e)); pg.on("response", r => { if (r.status() >= 400) errs.push(tema + " 404 " + r.url()) });
    await pg.goto(H + "/reserva/index.html"); await w(2500);
    await pg.evaluate(t => localStorage.setItem("crai-prefs", JSON.stringify({ tema: t })), tema);
    await pg.goto(H + "/reserva/index.html#ingresar"); await pg.reload(); await w(2500);
    await pg.screenshot({ path: `cap/${tema}-1-ingreso.png` });
    await pg.goto(H + "/equipo/index.html?pc=r-pc-02"); await w(1800);
    await pg.screenshot({ path: `cap/${tema}-2-equipo-acceso.png` });
    await pg.fill('#eqForm [name="u"]', "santiago.rodriguez@demo.uao.edu.co"); await pg.fill('#eqForm [name="c"]', "crai-demo-2026"); await pg.click('#eqForm button[type="submit"]'); await w(2500);
    await pg.screenshot({ path: `cap/${tema}-3-equipo-sesion.png` });
    await pg.evaluate(() => CRAI_CUENTAS.ingresar("laura.mendez@demo.uao.edu.co", "crai-demo-2026")); await w(800);
    await pg.goto(H + "/reserva/index.html#monitoreo-equipos"); await w(3500);
    await pg.screenshot({ path: `cap/${tema}-4-monitoreo.png` });
    await pg.evaluate(() => CRAI_CUENTAS.salir());
    await pg.goto(H + "/calendario/index.html#inicio"); await pg.reload(); await w(3000);
    await pg.screenshot({ path: `cap/${tema}-5-cerrojo.png` });
    await ctx.close();
  }
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const mp = await m.newPage();
  await mp.goto(H + "/reserva/index.html#ingresar"); await w(2500); await mp.screenshot({ path: "cap/movil-ingreso.png" });
  await mp.goto(H + "/equipo/index.html?pc=r-pc-02"); await w(2000); await mp.screenshot({ path: "cap/movil-equipo.png" });
  console.log("errores:", errs.length ? errs.join("\n") : "ninguno"); await b.close();
})();
