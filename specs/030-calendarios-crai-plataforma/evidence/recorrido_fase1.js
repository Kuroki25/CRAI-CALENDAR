/* Recorrido de la fase 1 de Calendarios CRAI sobre la aplicación real local.
 * Requiere: API en 127.0.0.1:3000 con `npm run sembrar` y frontend en 127.0.0.1:5173.
 * Uso: PW=<ruta a playwright> CLAVE=<SEMILLA_CLAVE> node recorrido_fase1.js
 * Datos ficticios (cuentas «demo»). Usa el Chrome instalado (channel "chrome"). */
const { chromium, devices } = require(process.env.PW);
const WEB = 'http://127.0.0.1:5173';
const CLAVE = process.env.CLAVE;
const R = [];
const ok = (id, c, d = '') => { R.push({ id, c }); console.log(`${c ? 'PASA ' : 'FALLA'} ${id.padEnd(48)} ${d}`); };

async function revisarPagina(p, id) {
  const m = await p.evaluate(() => ({
    scroll: document.documentElement.scrollWidth > window.innerWidth + 1,
    sinEtiqueta: [...document.querySelectorAll('input:not([type=hidden]),select,textarea')]
      .filter((e) => !(e.labels && e.labels.length) && !e.getAttribute('aria-label')).length,
    chicos: [...document.querySelectorAll('button, select, input:not([type=checkbox])')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height < 44; }).length,
    // Contraste WCAG 1.4.3 de cada texto visible contra el fondo efectivo (≥ 4,5:1).
    contraste: (() => {
      const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
      const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
        .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      const fondo = (e) => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length === 3 || c[3] > 0) return c.slice(0, 3); } return [255, 255, 255]; };
      const malos = [];
      for (const e of document.querySelectorAll('body *')) {
        if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility === 'hidden') continue;
        const a = lum(rgb(getComputedStyle(e).color).slice(0, 3)), b = lum(fondo(e));
        const k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        if (k < 4.5) malos.push(`${e.textContent.trim().slice(0, 25)} ${k.toFixed(1)}`);
      }
      return malos;
    })(),
  }));
  ok(`${id}: sin desplazamiento horizontal`, !m.scroll);
  ok(`${id}: todo campo con etiqueta`, m.sinEtiqueta === 0, `${m.sinEtiqueta} sin etiqueta`);
  ok(`${id}: controles de 44 px o más`, m.chicos === 0, `${m.chicos} más bajos`);
  ok(`${id}: contraste de texto ≥ 4,5:1`, m.contraste.length === 0, m.contraste.slice(0, 4).join(' | '));
}

(async () => {
  if (!CLAVE) throw new Error('Define CLAVE con la SEMILLA_CLAVE usada al sembrar.');
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [nombre, opciones] of [
    ['escritorio', { viewport: { width: 1366, height: 900 } }],
    ['celular', { ...devices['iPhone 13'] }],
    ['oscuro', { viewport: { width: 1366, height: 900 }, colorScheme: 'dark' }],
  ]) {
    const ctx = await b.newContext(opciones);
    const p = await ctx.newPage();
    const errores = [];
    p.on('pageerror', (e) => errores.push(String(e).slice(0, 160)));
    p.on('console', (m) => m.type() === 'error' && errores.push(m.text().slice(0, 160)));

    // 1. Búsqueda pública
    await p.goto(WEB + '/');
    await p.getByRole('link', { name: 'Ana Prueba (demo)' }).waitFor();
    const personas = await p.locator('main ul li h2').count();
    ok(`${nombre}: la búsqueda lista funcionarios`, personas === 2, `${personas} personas`);
    const eventos = await p.getByRole('region', { name: 'Eventos programados' }).locator('li').count();
    ok(`${nombre}: eventos programados aparte`, eventos === 6, `${eventos} eventos`);
    ok(`${nombre}: enlace de vuelta al portal (FR-023)`, await p.getByRole('link', { name: /Volver al portal CRAI/ }).isVisible());
    await revisarPagina(p, `${nombre} · inicio`);

    await p.getByLabel('Área').selectOption('servicios-para-el-aprendizaje');
    await p.waitForURL(/area=servicios-para-el-aprendizaje/);
    await p.getByRole('link', { name: 'Ana Prueba (demo)' }).waitFor({ state: 'detached' });
    await p.getByRole('link', { name: 'Bruno Ensayo (demo)' }).waitFor();
    ok(`${nombre}: filtro por área en la URL`, (await p.locator('main ul li h2').count()) === 1);
    const texto = await p.locator('main').innerText();
    ok(`${nombre}: la vista pública no muestra correos`, !texto.includes('@'));

    // 2. Perfil público
    await p.getByRole('link', { name: 'Bruno Ensayo (demo)' }).click();
    await p.getByRole('heading', { level: 1, name: 'Bruno Ensayo (demo)' }).waitFor();
    ok(`${nombre}: perfil con servicios`, await p.getByText('Reserva de iPad').isVisible());
    await revisarPagina(p, `${nombre} · perfil`);

    // 3. Ingreso de funcionario y gestión
    await p.goto(WEB + '/ingresar');
    await p.getByRole('button', { name: 'Ingresar' }).click();
    ok(`${nombre}: errores junto al campo`, await p.getByText('Escribe un correo válido.').isVisible());
    await p.getByLabel('Correo institucional').fill('ana@demo.crai.local');
    await p.getByLabel('Contraseña').fill(CLAVE);
    await p.getByRole('button', { name: 'Ingresar' }).click();
    await p.getByRole('heading', { name: 'Mis servicios' }).waitFor();
    await p.getByRole('button', { name: 'Editar' }).first().waitFor();
    const propios = await p.locator('main ul > li').count();
    ok(`${nombre}: el funcionario ve solo los suyos`, propios >= 1 && !(await p.getByText('Reserva de iPad').count()), `${propios} servicios`);
    await revisarPagina(p, `${nombre} · panel`);

    await p.getByRole('button', { name: 'Crear servicio' }).click();
    const dialogo = p.getByRole('dialog');
    await dialogo.waitFor();
    await dialogo.getByLabel('Nombre del servicio *').fill(`Asesoría de prueba ${nombre}`);
    await dialogo.getByLabel('Duración en minutos *').fill('2');
    await dialogo.getByRole('button', { name: 'Crear servicio' }).click();
    ok(`${nombre}: valida la duración`, await dialogo.getByText('La duración mínima es de 5 minutos.').isVisible());
    await dialogo.getByLabel('Duración en minutos *').fill('45');
    await dialogo.getByRole('button', { name: 'Crear servicio' }).click();
    await p.getByRole('heading', { name: `Asesoría de prueba ${nombre}` }).waitFor();
    ok(`${nombre}: crea un servicio propio`, true);

    // Borrar con el diálogo de confirmación; el foco vuelve al botón.
    const fila = p.locator('main ul > li', { has: p.getByRole('heading', { name: `Asesoría de prueba ${nombre}` }) });
    await fila.getByRole('button', { name: 'Borrar' }).click();
    await p.getByRole('dialog').getByRole('button', { name: 'Borrar servicio' }).click();
    await p.getByRole('heading', { name: `Asesoría de prueba ${nombre}` }).waitFor({ state: 'detached' });
    ok(`${nombre}: borra con confirmación`, true);

    // 4. Un usuario de la comunidad no gestiona
    await p.getByRole('button', { name: 'Salir' }).click();
    await p.goto(WEB + '/ingresar');
    await p.getByLabel('Correo institucional').fill('usuario@demo.crai.local');
    await p.getByLabel('Contraseña').fill(CLAVE);
    await p.getByRole('button', { name: 'Ingresar' }).click();
    await p.waitForURL(WEB + '/');
    ok(`${nombre}: el usuario no ve «Mis servicios»`, !(await p.getByRole('link', { name: 'Mis servicios' }).count()));
    await p.goto(WEB + '/panel/servicios');
    await p.getByText('Tu cuenta no tiene servicios para gestionar').waitFor();
    ok(`${nombre}: y el panel se lo explica`, true);

    await p.screenshot({ path: `${process.env.OUT || '.'}/fase1-${nombre}.png`, fullPage: true });
    ok(`${nombre}: sin errores de página ni de consola`, errores.length === 0, errores.join(' | '));
    await ctx.close();
  }
  await b.close();
  const fallas = R.filter((x) => !x.c).length;
  console.log(`\n${R.length - fallas} de ${R.length} comprobaciones pasan.`);
  process.exit(fallas ? 1 : 0);
})();
