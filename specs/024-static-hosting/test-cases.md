# 024 · Casos de prueba

**Entorno:** `app/` servida con `python -m http.server 8765 --bind 127.0.0.1`, Chromium
1255 vía Playwright 1.62.1. Escritorio 1366 × 900 y celular 390 × 844 emulado.

**Datos:** los ficticios que genera `demoGenerar` (perfil `demo-estudiante`, personal
`demo-staff-1` y `demo-staff-2`). Ninguno corresponde a una persona real.

**Cómo reejecutarlos:** el script es [`evidence/verificar-app.js`](evidence/verificar-app.js).
El repositorio no tiene `package.json` ni Playwright (TD-011), así que se le pasa la ruta
del módulo por la variable `PW`:

```bash
cd app && python -m http.server 8765 --bind 127.0.0.1 &
PW=/ruta/a/node_modules/playwright node evidence/verificar-app.js http://127.0.0.1:8765 ./salida
```

Cuando exista la suite de la spec [022](../022-regression-suite/spec.md), estos casos se
integran allí y dejan de depender de una ruta externa.

| ID | AC | Pasos | Resultado esperado | Resultado observado |
|---|---|---|---|---|
| TC-001 | AC-001, AC-029 | `cmp` de cada archivo de `app/` contra `references/original-prototype/prototipo-unificado/`, y `diff` de `index.html` | 30 iguales; `index.html` difiere solo en etiquetas `<script>` añadidas | 30 iguales, 1 distinto; `diff`: `39a40,41` — dos líneas `<script>`, ninguna modificada ni borrada |
| TC-002 | AC-002 | Abrir `/index.html` y esperar el render | Ninguna excepción de página | Sin excepciones |
| TC-003 | AC-003 | Leer el texto de `#nav` | Las cuatro secciones del usuario | «Inicio · Mis reservas · Tu experiencia · Mis solicitudes 1» |
| TC-004 | AC-004 | Leer `.u-hero`: `h1`, `.u-lead` y `.u-hero-img img` | Título, bajada e ilustración cargada | «Reserva tu espacio en el CRAI», `img/il-banner.jpg`, 537 px |
| TC-005 | AC-005 | Comprobar `#logoSlot img` con `naturalWidth > 0` | Logotipo cargado | Cargado |
| TC-006 | AC-006 | Leer `--vino` y `--rojo` de `:root` | `#7B1C34` y `#D50032` | `#7B1C34` y `#D50032` |
| TC-007 | AC-007 | Leer `font-family` de `body` | Empieza por Hanken Grotesk | `"Hanken Grotesk", system-ui, …` |
| TC-008 | AC-008 | `scrollWidth − clientWidth` a 1366 px | 0 | 0 px |
| TC-009 | AC-009 | Pulsar «Buscar espacios disponibles» en `#uform` | Ruta `#buscar` con resultados | Ruta `#buscar`, 9 tipos en `#ufTipo` |
| TC-010 | AC-010 | Leer los indicadores de la cabecera de resultados | Disponibles, ocupados o pendientes, no operativos y total | 38 / 24 / 1 sobre 63 recursos |
| TC-011 | AC-011 | Contar `article.u-type` | Al menos un tipo listado, con su ficha | 8 artículos, 0 sin cupo |
| TC-012 | AC-012 | Pulsar el primer `button.u-exp` | Aparecen los `.u-tile` del tipo | «Ver 3 salas» → 3 botones, 3 seleccionables |
| TC-013 | AC-013 | Revisar `title` y `aria-pressed` de cada `.u-tile` | Todos con estado en texto | 3/3 con `title`, 3 con `aria-pressed` |
| TC-014 | AC-014 | Leer `crai-prototipo-unificado-db` | Datos ficticios suficientes para ver la plataforma en uso | 761 documentos: 64 recursos, 37 reservas, 347 franjas, 14 casos |
| TC-015 | AC-015 | Leer el rótulo de `[aria-label="Entorno local"]` | «Datos de ejemplo ficticios» | «Datos de ejemplo ficticios» |
| TC-016 | AC-016 | Leer `.demobar` | Contiene «PROTOTIPO» y el modo | «PROTOTIPO · Búsqueda y disponibilidad unificadas · Viendo como Valentina…» |
| TC-017 | AC-017 | `scrollWidth − clientWidth` a 390 px | 0 | 0 px |
| TC-018 | AC-018 | Abrir en celular emulado | Sin excepciones | Sin excepciones |
| TC-019 | AC-019 | Abrir `/plataforma.html` | Sin excepciones | Sin excepciones |
| TC-020 | AC-020 | Listar las claves `crai*` de `localStorage` | Solo las de plataforma | `crai-pages-plataforma-db`; ninguna de la demo |
| TC-021 | AC-021 | Leer el rótulo del entorno local | «Catálogo real · datos de este navegador» | Igual |
| TC-022 | AC-022 | Contar `reservas/` en el almacenamiento de plataforma | 0 | 0 |
| TC-023 | AC-023 | Bloquear cdnjs y Google Fonts; abrir el inicio | Carga y renderiza sin excepciones | 1852 caracteres, 0 errores |
| TC-024 | AC-024 | Contar peticiones externas fallidas y leer la tipografía aplicada | Se bloquean las externas; la tipografía cae al respaldo | 5 bloqueadas; respaldo `system-ui` |
| TC-025 | AC-025 | `bash app/verificar-publicacion.sh` | Los 6 controles pasan | 6/6, «Se puede publicar» |
| TC-026 | AC-026 | Dejar un archivo sin declarar y volver a ejecutar | Falla y no publica | Falló con `MANIFIESTO.txt.tmp` y detuvo la publicación |
| TC-027 | AC-030 | Buscar rutas absolutas en `app/` | Solo `/_blob/` | Solo `/_blob/` |
| TC-028 | AC-027 | Publicar y pedir rutas de `docs/`, `specs/` y `references/` a la URL | 404 en las tres; 200 en los recursos de `app/` | **404** en las tres; 200 en `/`, `/plataforma.html`, `/js/correcciones.js`, `/css/estilos.css`, `/img/logo.png` |
| TC-029 | AC-028 | Subir un adjunto en un caso y pulsar su enlace en el sitio publicado | Se abre el archivo | **Pendiente** (`024/T-018`): el sitio ya está publicado; falta ejecutar este caso |
| TC-030 | AC-027 | Abrir la URL publicada en escritorio y celular y repetir TC-002 a TC-024 | Mismos resultados que en local | **25 de 25**, iguales que en local, contra `https://kuroki25.github.io/CRAI-Calendar-Test/`. Evidencia en `evidence/publicado/` |

## Lo que estos casos no prueban

- **Concurrencia.** Cada navegador tiene sus datos: dos personas con la misma URL no
  comparten reservas. `001/TC-020` sigue sin ser reproducible (Q-056).
- **Accesibilidad.** No se ejecutó axe-core; NFR-005 solo comprueba que el estado no
  dependa únicamente del color. La revisión completa es de la spec 022.
- **Los módulos ausentes.** Los 17 del ZIP del 2026-12-07 no están en el repositorio y no
  se probaron (Q-059).
