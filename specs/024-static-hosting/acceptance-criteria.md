# 024 · Criterios de aceptación

Verificados el **2026-12-07** sobre `app/` servida con `python -m http.server 8765` en
Chromium 1255 (Playwright 1.62.1). Script y capturas en [`evidence/`](evidence/);
resultados crudos en [`evidence/resultado.json`](evidence/resultado.json).

`VERIFIED (prototipo local)` significa: lo ejecutó el script, con ese resultado, ese día.
No significa verificado en GitHub Pages: eso solo puede comprobarse cuando exista la URL.

| ID | FR / NFR | Criterio | Estado |
|---|---|---|---|
| AC-001 | FR-001 | **Dado** el prototipo de solo lectura, **cuando** se compara archivo por archivo con `app/`, **entonces** 30 archivos son byte a byte idénticos y `index.html` difiere solo en las etiquetas `<script>` añadidas | `VERIFIED (prototipo local)` · `cmp`: 30 iguales; `diff index.html`: 2 líneas añadidas, ninguna modificada |
| AC-002 | FR-002, NFR-002 | **Dado** el sitio servido por HTTP, **cuando** se abre `index.html`, **entonces** carga sin ninguna excepción de página | `VERIFIED (prototipo local)` · A1: sin excepciones |
| AC-003 | FR-001 | **Cuando** termina de cargar, **entonces** la navegación muestra Inicio, Mis reservas, Tu experiencia y Mis solicitudes | `VERIFIED (prototipo local)` · A2 |
| AC-004 | FR-011 | **Entonces** el hero muestra «Reserva tu espacio en el CRAI», su bajada y la ilustración original cargada | `VERIFIED (prototipo local)` · A3: `img/il-banner.jpg`, 537 px de alto |
| AC-005 | FR-011 | **Entonces** el logotipo original está presente y cargado | `VERIFIED (prototipo local)` · A4 |
| AC-006 | FR-011 | **Entonces** los tokens de marca valen `--vino #7B1C34` y `--rojo #D50032` | `VERIFIED (prototipo local)` · A5 |
| AC-007 | FR-011 | **Entonces** la familia tipográfica aplicada es Hanken Grotesk | `VERIFIED (prototipo local)` · A6 |
| AC-008 | NFR-001 | **Dado** un ancho de 1366 px, **entonces** no hay desplazamiento horizontal | `VERIFIED (prototipo local)` · A7: exceso 0 px |
| AC-009 | FR-001 | **Cuando** se envía el formulario de búsqueda, **entonces** la ruta pasa a `#buscar` y se muestran los resultados | `VERIFIED (prototipo local)` · B1: 9 tipos, ruta `#buscar` |
| AC-010 | FR-001 | **Entonces** los indicadores muestran disponibles, ocupados o pendientes y no operativos, con el total de recursos | `VERIFIED (prototipo local)` · B2: 38 / 24 / 1 sobre 63 recursos |
| AC-011 | FR-001 | **Entonces** se lista un artículo por tipo de espacio con su piso, capacidad y duración | `VERIFIED (prototipo local)` · B3: 8 artículos `.u-type` |
| AC-012 | FR-001 | **Cuando** se despliega un tipo con varios recursos, **entonces** aparecen los botones numerados por recurso | `VERIFIED (prototipo local)` · B4: «Ver 3 salas» → 3 botones, 3 seleccionables |
| AC-013 | NFR-005 | **Entonces** cada botón de recurso lleva su estado en texto (`title`) y `aria-pressed`, no solo color | `VERIFIED (prototipo local)` · B5: 3/3 con texto, 3 con `aria-pressed` |
| AC-014 | FR-003 | **Dado** el modo demo recién abierto, **entonces** se generan datos ficticios suficientes para ver la plataforma en uso | `VERIFIED (prototipo local)` · C1: 761 documentos, 37 reservas, 347 franjas, 14 casos |
| AC-015 | FR-009 | **Entonces** la barra del entorno local dice «Datos de ejemplo ficticios» | `VERIFIED (prototipo local)` · C2 |
| AC-016 | FR-012 | **Entonces** la franja «PROTOTIPO» es visible y nombra el modo | `VERIFIED (prototipo local)` · C3 |
| AC-017 | NFR-001 | **Dado** un ancho de 390 px, **entonces** no hay desplazamiento horizontal | `VERIFIED (prototipo local)` · D1: exceso 0 px |
| AC-018 | NFR-002 | **Dado** un celular emulado, **entonces** carga sin excepciones | `VERIFIED (prototipo local)` · D2 |
| AC-019 | FR-004, NFR-002 | **Cuando** se abre `plataforma.html`, **entonces** carga sin excepciones | `VERIFIED (prototipo local)` · E1 |
| AC-020 | FR-005 | **Entonces** usa `crai-pages-plataforma-*` y no escribe en las claves de la demo | `VERIFIED (prototipo local)` · E2 |
| AC-021 | FR-009 | **Entonces** la barra dice «Catálogo real · datos de este navegador» | `VERIFIED (prototipo local)` · E3 |
| AC-022 | FR-004 | **Entonces** no hay ninguna reserva ficticia sembrada | `VERIFIED (prototipo local)` · E4: 0 reservas |
| AC-023 | NFR-003 | **Dado** que se bloquean CDN y Google Fonts, **entonces** la aplicación sigue cargando y renderizando sin excepciones | `VERIFIED (prototipo local)` · F1: 1852 caracteres, 0 errores |
| AC-024 | NFR-003, NFR-004 | **Entonces** se identifican las peticiones externas bloqueadas y la tipografía cae al respaldo | `VERIFIED (prototipo local)` · F2: 5 bloqueadas; F3: respaldo `system-ui` |
| AC-025 | FR-007 | **Dado** `app/` tal como está, **cuando** se ejecuta la comprobación previa, **entonces** sus 6 controles pasan | `VERIFIED (prototipo local)` · `bash app/verificar-publicacion.sh`: 6/6 |
| AC-026 | FR-007 | **Dado** un archivo no declarado en el manifiesto, **entonces** la comprobación falla y no se publica | `VERIFIED (prototipo local)` · ocurrió con `MANIFIESTO.txt.tmp`: la comprobación lo detuvo |
| AC-027 | FR-006 | **Cuando** se publica, **entonces** se sube `app/` y ningún archivo de `docs/`, `specs/` o `references/` | `VERIFIED (GitHub Pages)` 2026-12-07 · `/docs/`, `/specs/` y `/references/` responden **404**; `/`, `/plataforma.html`, `/js/`, `/css/` e `/img/` responden 200 |
| AC-028 | FR-008 | **Dado** un adjunto guardado, **cuando** se pulsa su enlace bajo un subdirectorio, **entonces** se abre en vez de dar 404 | **No verificado** · el sitio ya está publicado bajo `/CRAI-Calendar-Test/`, pero falta subir un adjunto y pulsarlo (`024/T-018`) |
| AC-029 | FR-010 | **Entonces** `base.js`, `modulos.js`, `unificado.js` y todos los demás archivos de lógica son byte a byte los del prototipo original: ningún módulo nuevo los edita | `VERIFIED (prototipo local)` · incluido en AC-001; los únicos archivos propios de `app/` son los 7 que lista `MANIFIESTO.txt` |
| AC-030 | FR-002 | **Entonces** no hay rutas absolutas salvo `/_blob/`, que se resuelve en el cliente | `VERIFIED (prototipo local)` · control 6 de la comprobación previa |
