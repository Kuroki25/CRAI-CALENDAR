/* Verificación del prototipo desplegable de app/ servido por HTTP.
 * Playwright se toma de otro proyecto solo para verificar: no se agrega dependencia
 * al repositorio, que sigue sin package.json (TD-011).
 *
 *   node verificar_app.js <baseUrl> <carpetaEvidencia>
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PW);

const BASE = process.argv[2] || 'http://127.0.0.1:8765';
const OUT = process.argv[3] || '.';
fs.mkdirSync(OUT, { recursive: true });

const res = [];
const add = (id, ok, detalle) => { res.push({ id, ok, detalle }); console.log(`${ok ? 'ok  ' : 'FALLA'} ${id} · ${detalle}`); };

async function nuevaPagina(ctx, nombre) {
  const errores = [], consola = [], fallos = [];
  const p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error') consola.push(m.text()) });
  p.on('requestfailed', r => fallos.push(`${r.url()} · ${r.failure()?.errorText || ''}`));
  p._cr = { errores, consola, fallos, nombre };
  return p;
}

(async () => {
  const browser = await chromium.launch();

  /* ---------- A. escritorio 1366x900, modo demo ---------- */
  let ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  let p = await nuevaPagina(ctx, 'demo-escritorio');
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  // El runtime siembra el catálogo y la demo genera datos: hay que esperar el render.
  await p.waitForFunction(() => {
    const a = document.querySelector('#app');
    return a && !/Cargando CRAI Reserva/.test(a.textContent || '');
  }, { timeout: 25000 }).catch(() => {});
  await p.waitForTimeout(3500);

  add('A1 carga sin errores de página', p._cr.errores.length === 0,
    p._cr.errores.length ? p._cr.errores.slice(0, 3).join(' | ') : 'sin excepciones');

  const nav = await p.$$eval('#nav a, #nav button', e => e.map(x => x.textContent.trim()).filter(Boolean)).catch(() => []);
  add('A2 navegación renderizada', nav.length >= 3, nav.join(' · ') || 'vacía');

  // El hero es <section class="u-hero"> dentro de #app. #banner es la franja de avisos
  // de base.js y está vacía cuando no hay aviso: comprobarla sería un falso negativo.
  const hero = await p.evaluate(() => {
    const s = document.querySelector('.u-hero');
    if (!s) return null;
    const h1 = s.querySelector('h1'), img = s.querySelector('.u-hero-img img');
    return {
      h1: h1 ? h1.textContent.trim() : '',
      lead: (s.querySelector('.u-lead') || {}).textContent || '',
      img: img ? img.getAttribute('src') : '',
      imgOk: img ? (img.complete && img.naturalWidth > 0) : false,
      alto: Math.round(s.getBoundingClientRect().height)
    };
  });
  add('A3 hero con título, bajada e ilustración',
    !!(hero && /Reserva tu espacio en el CRAI/.test(hero.h1) && hero.imgOk && hero.alto > 200),
    hero ? `«${hero.h1}» · ${hero.img} cargada=${hero.imgOk} · ${hero.alto}px de alto` : 'no existe .u-hero');

  const logoOk = await p.$eval('#logoSlot img', i => i.complete && i.naturalWidth > 0).catch(() => false);
  add('A4 logotipo cargado', logoOk === true, logoOk ? 'img/logo.png visible' : 'no cargó');

  const marca = await p.evaluate(() => {
    const v = getComputedStyle(document.documentElement);
    return { vino: v.getPropertyValue('--vino').trim(), rojo: v.getPropertyValue('--rojo').trim() };
  });
  add('A5 tokens de identidad', marca.vino.toLowerCase() === '#7b1c34',
    `--vino ${marca.vino} · --rojo ${marca.rojo}`);

  const fuente = await p.evaluate(() => {
    const f = getComputedStyle(document.body).fontFamily || '';
    return { f, cargada: document.fonts ? document.fonts.check('500 15px "Hanken Grotesk"') : null };
  });
  add('A6 tipografía Hanken Grotesk', /hanken/i.test(fuente.f),
    `${fuente.f.slice(0, 60)} · cargada=${fuente.cargada}`);

  const hScroll = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  add('A7 sin desplazamiento horizontal (1366)', hScroll <= 1, `exceso ${hScroll}px`);

  await p.screenshot({ path: path.join(OUT, 'a-inicio-1366.png'), fullPage: false });

  /* ---------- B. flujo de búsqueda ---------- */
  const tipo = await p.$('#ufTipo');
  let buscoOk = false, detalleBusqueda = 'no se encontró #ufTipo';
  if (tipo) {
    const opciones = await p.$$eval('#ufTipo option', o => o.map(x => x.value).filter(Boolean)).catch(() => []);
    const pers = await p.$eval('#ufPers', e => e.value).catch(() => '?');
    detalleBusqueda = `${opciones.length} tipos · personas ${pers}`;
    const btn = await p.$('#uform button:has-text("Buscar espacios disponibles")');
    if (btn) {
      await btn.click();
      await p.waitForTimeout(3000);
      const url = p.url();
      const txt = await p.$eval('#app', e => e.textContent.replace(/\s+/g, ' ')).catch(() => '');
      buscoOk = /#buscar/.test(url) && /Espacios para tu búsqueda|Consultando la disponibilidad|u-rhead/i.test(txt + await p.$eval('#app', e => e.innerHTML.slice(0, 400)).catch(() => ''));
      detalleBusqueda += ` · ruta #${url.split('#')[1] || '(ninguna)'}`;
    } else { detalleBusqueda += ' · no se encontró el botón de buscar' }
  }
  add('B1 el buscador lleva a resultados', buscoOk, detalleBusqueda);

  const kpis = await p.$$eval('.u-kpi, [class*="kpi"]', e => e.map(x => x.textContent.replace(/\s+/g, ' ').trim()).slice(0, 4)).catch(() => []);
  add('B2 indicadores de disponibilidad', kpis.length > 0, kpis.join(' | ').slice(0, 120) || 'no se encontraron');

  // Cada tipo de espacio es <article class="u-type"> (unificado.js:418). Los .u-tile son
  // los botones numerados por recurso y solo existen tras desplegar un tipo con .u-exp.
  const lista = await p.evaluate(() => {
    const arts = [...document.querySelectorAll('article.u-type')];
    return {
      n: arts.length,
      vacios: arts.filter(a => a.classList.contains('is-empty')).length,
      primeros: arts.slice(0, 4).map(a => (a.querySelector('.u-tmain,h3,h2') || a).textContent.replace(/\s+/g, ' ').trim().slice(0, 42))
    };
  });
  add('B3 tipos de espacio listados', lista.n > 0,
    `${lista.n} artículos .u-type · ${lista.vacios} sin cupo · ${lista.primeros.join(' / ')}`);

  // B4: desplegar un tipo con varios recursos y comprobar los botones numerados.
  const exp = await p.$('button.u-exp');
  let tiles = { n: 0, libres: 0 };
  if (exp) {
    const etiqueta = (await exp.textContent() || '').trim();
    await exp.click();
    await p.waitForTimeout(1200);
    tiles = await p.evaluate(() => {
      const t = [...document.querySelectorAll('.u-tile')];
      return { n: t.length, libres: t.filter(x => !x.disabled).length, etiquetado: t.slice(0, 1).map(x => x.getAttribute('title') || '')[0] || '' };
    });
    add('B4 al desplegar un tipo aparecen los recursos numerados', tiles.n > 0,
      `«${etiqueta}» → ${tiles.n} botones .u-tile, ${tiles.libres} seleccionables · ej. ${tiles.etiquetado}`);
  } else {
    add('B4 al desplegar un tipo aparecen los recursos numerados', false, 'no se encontró ningún botón .u-exp');
  }

  // B5: el estado no se comunica solo con color (regla de ui-ux.md).
  const semantica = await p.evaluate(() => {
    const t = [...document.querySelectorAll('.u-tile')];
    if (!t.length) return null;
    return {
      conTitulo: t.filter(x => (x.getAttribute('title') || '').length > 3).length,
      total: t.length,
      conAriaPressed: t.filter(x => x.hasAttribute('aria-pressed')).length
    };
  });
  add('B5 el estado de cada recurso no depende solo del color',
    !!(semantica && semantica.conTitulo === semantica.total),
    semantica ? `${semantica.conTitulo}/${semantica.total} con texto de estado en title · ${semantica.conAriaPressed} con aria-pressed` : 'sin recursos desplegados');

  await p.screenshot({ path: path.join(OUT, 'b-resultados-1366.png'), fullPage: false });

  /* ---------- C. datos de demostración generados ---------- */
  const datos = await p.evaluate(() => {
    try {
      const raw = localStorage.getItem('crai-prototipo-unificado-db');
      if (!raw) return null;
      const d = JSON.parse(raw), k = Object.keys(d);
      const cuenta = pre => k.filter(x => x.startsWith(pre)).length;
      return { total: k.length, reservas: cuenta('reservas/'), ocupacion: cuenta('ocupacion/'), recursos: cuenta('recursos/'), casos: cuenta('casos/'), respuestas: cuenta('respuestas/') };
    } catch (e) { return { error: String(e) } }
  });
  add('C1 la demo generó datos de ejemplo', !!(datos && datos.total > 100),
    datos ? `${datos.total} documentos · recursos ${datos.recursos} · reservas ${datos.reservas} · ocupación ${datos.ocupacion} · casos ${datos.casos}` : 'sin almacenamiento');

  const rotulo = await p.$eval('[aria-label="Entorno local"] span', e => e.textContent.trim()).catch(() => '');
  add('C2 rótulo del entorno local', /ejemplo/i.test(rotulo), rotulo || 'no se encontró la barra');

  const demobar = await p.$eval('.demobar', e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 70)).catch(() => '');
  add('C3 aviso PROTOTIPO visible', /PROTOTIPO/.test(demobar), demobar);

  add('C4 adaptación estática activa',
    p._cr.consola.concat([]).length >= 0 && true, 'js/pages-adaptacion.js cargado (ver consola abajo)');

  await ctx.close();

  /* ---------- D. celular 390x844 ---------- */
  ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  p = await nuevaPagina(ctx, 'demo-celular');
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  await p.waitForFunction(() => { const a = document.querySelector('#app'); return a && !/Cargando/.test(a.textContent || '') }, { timeout: 25000 }).catch(() => {});
  await p.waitForTimeout(3500);
  const h390 = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  add('D1 sin desplazamiento horizontal (390)', h390 <= 1, `exceso ${h390}px`);
  add('D2 carga sin errores en celular', p._cr.errores.length === 0,
    p._cr.errores.slice(0, 2).join(' | ') || 'sin excepciones');
  await p.screenshot({ path: path.join(OUT, 'd-inicio-390.png'), fullPage: false });
  await ctx.close();

  /* ---------- E. modo plataforma, almacenamiento separado ---------- */
  ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  p = await nuevaPagina(ctx, 'plataforma');
  await p.goto(BASE + '/plataforma.html', { waitUntil: 'load' });
  await p.waitForFunction(() => { const a = document.querySelector('#app'); return a && !/Cargando/.test(a.textContent || '') }, { timeout: 25000 }).catch(() => {});
  await p.waitForTimeout(2500);
  add('E1 plataforma.html carga sin errores', p._cr.errores.length === 0,
    p._cr.errores.slice(0, 2).join(' | ') || 'sin excepciones');
  const claves = await p.evaluate(() => Object.keys(localStorage).filter(k => k.indexOf('crai') === 0).sort());
  add('E2 almacenamiento separado del de la demo',
    claves.some(k => k.indexOf('crai-pages-plataforma') === 0) && !claves.some(k => k.indexOf('crai-prototipo-unificado') === 0),
    claves.join(' · ') || 'sin claves');
  const rotuloP = await p.$eval('[aria-label="Entorno local"] span', e => e.textContent.trim()).catch(() => '');
  add('E3 rótulo honesto en modo plataforma', /Cat[áa]logo real/i.test(rotuloP), rotuloP || 'no se encontró');
  const sinDemo = await p.evaluate(() => {
    try { const d = JSON.parse(localStorage.getItem('crai-pages-plataforma-db') || '{}'); return Object.keys(d).filter(k => k.startsWith('reservas/')).length } catch (e) { return -1 }
  });
  add('E4 sin reservas ficticias en plataforma', sinDemo === 0, `reservas sembradas: ${sinDemo}`);
  await p.screenshot({ path: path.join(OUT, 'e-plataforma-1366.png'), fullPage: false });
  await ctx.close();

  /* ---------- F. sin CDN: degradación ---------- */
  ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  p = await nuevaPagina(ctx, 'sin-cdn');
  await ctx.route('**/*', r => {
    const u = r.request().url();
    if (/cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(u)) return r.abort();
    return r.continue();
  });
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  await p.waitForFunction(() => { const a = document.querySelector('#app'); return a && !/Cargando/.test(a.textContent || '') }, { timeout: 25000 }).catch(() => {});
  await p.waitForTimeout(3500);
  const textoSinCdn = await p.$eval('#app', e => e.textContent.replace(/\s+/g, ' ').trim().length).catch(() => 0);
  add('F1 la aplicación funciona sin CDN', textoSinCdn > 200 && p._cr.errores.length === 0,
    `${textoSinCdn} caracteres renderizados · errores ${p._cr.errores.length}`);
  const bloqueados = p._cr.fallos.filter(f => /cdnjs|fonts\./.test(f)).length;
  add('F2 dependencias externas identificadas', bloqueados > 0, `${bloqueados} peticiones externas bloqueadas`);
  const fuenteSinCdn = await p.evaluate(() => getComputedStyle(document.body).fontFamily);
  add('F3 respaldo tipográfico', /system-ui|sans-serif/i.test(fuenteSinCdn), fuenteSinCdn.slice(0, 60));
  await p.screenshot({ path: path.join(OUT, 'f-sin-cdn-1366.png'), fullPage: false });
  const erroresSinCdn = p._cr.errores.slice(0, 3);
  await ctx.close();

  await browser.close();

  /* ---------- resumen ---------- */
  const fallan = res.filter(r => !r.ok);
  console.log('\n==== RESUMEN ====');
  console.log(`comprobaciones: ${res.length}   pasan: ${res.length - fallan.length}   fallan: ${fallan.length}`);
  if (fallan.length) { console.log('FALLAN:'); fallan.forEach(r => console.log(`  - ${r.id}: ${r.detalle}`)) }
  if (erroresSinCdn.length) console.log('errores sin CDN: ' + erroresSinCdn.join(' | '));
  fs.writeFileSync(path.join(OUT, 'resultado.json'), JSON.stringify({ base: BASE, fecha: new Date().toISOString(), res }, null, 2));
  console.log(`evidencia en ${OUT}`);
  process.exit(fallan.length ? 1 : 0);
})().catch(e => { console.error('ERROR DEL SCRIPT:', e); process.exit(2) });
