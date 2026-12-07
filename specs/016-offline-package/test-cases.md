# Spec 016 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** el paquete `references/original-prototype/paquete-CRAI-Reserva-UAO/` copiado a un directorio de trabajo y abierto por `file://` (`plataforma/index.html` y `demo/index.html`), con Playwright (Chromium), **CDN y Google Fonts bloqueados** (`page.route(/googleapis|gstatic|cdnjs/, r => r.abort())`), escritorio de 1366 × 900 e iPhone 13 emulado. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Aviso sobre la evidencia existente (TD-011):** los scripts de `references/verification-evidence/` usan **rutas absolutas de la sesión del 2026-12-04** (`'file://' + process.cwd() + '/paquete/CRAI-Reserva-UAO/…'`) y **no se ejecutan tal cual**. Además, t9, t10 y t11 se tomaron sobre una versión del paquete que aún incluía `recomendaciones.js` (ADR-012, TD-009), y t25 y t28 reciben la URL como argumento, por lo que no prueban `file://` por sí mismos.
>
> **Datos:** catálogo real del CRAI en `plataforma/` y datos ficticios generados por la demo en `demo/`. Nunca datos personales reales; los formularios se llenan con nombres ficticios rotulados («Prueba Usuario», «Ana Prueba»).
>
> **Selectores y nombres reales verificados por grep (2026-12-07):**
> - estructura: `#logoSlot img`, `.brand-t`, `#nav`, `#banner`, `#app`, `#drawer`, `#dlg`, `#toast`;
> - demo: `.demobar`, `.demobar .dtag`, `#demoTxt`, `.seg button[data-v]`;
> - flujo: `#ufTipo`, `.u-go`, `[data-exp]`, `.u-type [data-sel]`, `#uSbGo`, `#uRec`, `#uRecA`, `#uRecGo`, `#rMot`, `#rPers`, `#pLey`, `#rgo`, `#rerr`, `#grid .c`, `#ugrid`, `#snav button`;
> - **la barra del entorno local no tiene `id` ni clase CSS**: se selecciona por `[role="region"][aria-label="Entorno local"]`, y sus botones por su texto «Administración», «Usuario» y «Reiniciar datos»;
> - globales: `window.claude`, `window.CRAI_LOCAL`, `window.CRAI_LOCAL_API`, `window.CRAI_SEED`, `window.CRAI_ASSETS`, `S`, `S.mis`, `S.uid`, `S.realUid`, `S.col.recursos`, `DEMO_UID`, `demoGenerar`, `migrarServicios`, `renderGrid`, `get`, `rangeFree`, `syncTimes`, `crearReserva`;
> - claves de `localStorage`: `crai-plataforma-db`, `crai-plataforma-archivos`, `crai-plataforma-rol`, `crai-demo-db`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Abrir `plataforma/index.html` y `demo/index.html` por `file://` con CDN y fuentes bloqueadas; escuchar `pageerror` | Las dos cargan `#app` con contenido (no el texto «Cargando CRAI Reserva…») y la lista de `pageerror` queda vacía | t9 (versión anterior del paquete) |
| TC-002 | AC-002 | Abrir el paquete en iPhone 13 emulado; cerrar los diálogos abiertos | `document.documentElement.scrollWidth <= innerWidth + 1` | — (t25 y t28 lo hacen sobre las versiones publicadas) |
| TC-003 | AC-003 | Comparar la línea 76 de `paquete/plataforma/js/base.js` con la línea 777 de `version-publicada/plataforma-estable.html` | Las dos líneas son idénticas; `runtime-local.js` es el único archivo que define `window.claude` en el paquete | — (comparación de código) |
| TC-004 | AC-004 | En `plataforma/` sin conexión: `S.f.cat = 'c-sala-grupal'`, `renderGrid()`, pulsar la primera celda de `#grid .c:not([disabled])`, completar el formulario y confirmar con `#rgo` | `Object.keys(S.mis).length` aumenta en 1; la reserva tiene su código `CR-AAMMDD-XXXXX`; la grilla refleja la franja ocupada sin recargar | t9, t10, t11 |
| TC-005 | AC-005 | Unitaria sobre `docRef('ocupacion/x__2026-12-07').acquire({holder:'A', ttlMs:1200})` y, sin liberar, el mismo `acquire` con `holder:'B'`; después `release()` de A y reintento de B | El primero devuelve `acquired: true` con `expiresAt`; el segundo, `acquired: false`; tras `release`, B obtiene `acquired: true` | — |
| TC-006 | AC-006 | Usar las dos copias en el mismo navegador; leer las claves de `localStorage` | Existen `crai-plataforma-db` y `crai-demo-db` por separado; las reservas creadas en una no aparecen en `S.mis` de la otra | — |
| TC-007 | AC-007 | Borrar el almacenamiento del origen; abrir `plataforma/index.html`; leer `S.col.recursos`. Recargar y crear una reserva; recargar otra vez | Primera apertura: 64 registros de recurso sembrados desde `window.CRAI_SEED`. Tras recargar, la reserva creada sigue ahí: no se resiembra ni se pierde | t9, t10, t11 (parcial) |
| TC-008 | AC-008 | En `plataforma/`, con rol de administración, leer `await S.user.id()`; cambiar a «Usuario» y repetir | Devuelve `local-administrador` y después `local-usuario` | — |
| TC-009 | AC-009 | Abrir las dos copias y consultar `[role="region"][aria-label="Entorno local"]` | Existe en ambas, con el texto «Datos de ejemplo» y el botón «Reiniciar datos». En `plataforma/` hay además «Administración» y «Usuario»; en `demo/` no | — |
| TC-010 | AC-010 | En `plataforma/` pulsar «Usuario» | `localStorage.getItem('crai-plataforma-rol')` es `"usuario"`; la página se recarga; `#nav` deja de ofrecer la ruta de administración | — |
| TC-011 | AC-011 | Crear una reserva; pulsar «Reiniciar datos» y aceptar el diálogo de confirmación. Repetir cancelándolo | Al aceptar: `crai-plataforma-db` y `crai-plataforma-archivos` quedan borradas y tras recargar `S.mis` está vacío. Al cancelar: nada cambia | — |
| TC-012 | AC-012 | Subir por `S.assets.upload` un archivo ficticio de 4 MB y luego uno de 100 KB | El de 4 MB lanza «En el entorno local los archivos deben pesar menos de 3 MB.»; el de 100 KB devuelve `{id, url:'/_blob/<id>'}` y la imagen se muestra con su *data URL* | — |
| TC-013 | AC-013 | Leer `window.CRAI_LOCAL` en cada copia | `{modo:"plataforma", clave:"crai-plataforma"}` y `{modo:"demo", clave:"crai-demo"}` | — |
| TC-014 | AC-014 | Abrir `plataforma/` y evaluar `typeof DEMO_UID`, `typeof demoGenerar` y `S.uid`; repetir en `demo/` | En `plataforma/`: `"undefined"`, `"undefined"` y `S.uid` igual a `local-administrador` o `local-usuario`; no hay documentos `reservas/` sin que el usuario reserve. En `demo/`: las dos funciones existen y `S.uid === 'demo-estudiante'` con `S.realUid` distinto | — |
| TC-015 | AC-015 | Leer `.demobar .dtag` y `#demoTxt` en `demo/`; buscar `.demobar` en `plataforma/`; buscar la etiqueta «PROTOTIPO» en las dos | `demo/`: «DEMO» y «Datos de ejemplo ficticios para presentación». `plataforma/`: no hay `.demobar`. Ninguna copia muestra «PROTOTIPO» | t25 (sobre la demo publicada) |
| TC-016 | AC-016 | Instrumentar `migrarServicios` en `plataforma/` y esperar a que `init()` termine; comparar con la versión publicada | En el paquete se invoca una vez; en la publicada no se invoca porque `window.CRAI_LOCAL` es `undefined` | — |
| TC-017 | AC-017 | Tras cargar, evaluar `String(crearReserva).slice(0,60)` y que existan `renderGrid`, `get`, `rangeFree`, `syncTimes` y `estadoRango` | `crearReserva` aparece envuelta (no es la definición original de la base) y las cinco funciones son `function`; sin errores de referencia en consola | t10, t9 |
| TC-018 | AC-018 | Recorrer las claves de primer nivel de `datos/catalogo.json` | 241 claves, agrupadas en 11 prefijos de colección; ninguna empieza por `usuarios/`, `reservas/`, `ocupacion/`, `casos/` ni `respuestas/`; la única dirección de correo del archivo es `crai@uao.edu.co` | — (inspección de datos del 2026-12-07) |
| TC-019 | AC-019 | Leer `datos/computadores-codigos.csv` completo | Encabezado `No. PC;Nombre;Código interno;Código de barras;Estado del código`; 40 filas; exactamente 8 con el código vacío y estado «Pendiente», correspondientes a PC-04, 11, 13, 23, 25, 28, 31 y 38 | — (inspección de datos del 2026-12-07: comprobado) |
| TC-020 | AC-020 | Listar `despliegue/`; buscar cadenas de conexión, contraseñas o correos personales en los cuatro archivos | Los cuatro archivos previstos; ninguna credencial ni dirección escrita; el worker obtiene todo de `process.env` y falla con «Falta la variable …» si no está | — |
| TC-021 | AC-021 | Revisar `LEEME.md` y `documentacion.html` | `LEEME.md` sin la fila de `recomendaciones.js`, con la tabla de «Módulos agregados» bien formada y los tres archivos de `datos/` listados; `documentacion.html` con una fecha que corresponda al contenido | **Falla hoy** (TD-009, TD-010) |
| TC-022 | AC-022 | Con CDN bloqueado: confirmar una reserva y abrir la confirmación; exportar en Excel; exportar en CSV; generar un PDF de informe | El QR se muestra como el código en texto; Excel y PDF avisan «No se pudo cargar el generador de Excel.» y «No se pudo cargar el generador de PDF.»; el CSV se descarga; sin errores de página | t9, t10 (parcial: solo la ausencia de errores) |
| TC-023 | AC-023 | Confirmar una reserva y revisar la cola de correos en administración | El aviso figura en cola, sin estado «enviado» ni mensaje que afirme un envío; `cfg/general.correo.estado` sigue en `no_configurado` | — |
| TC-024 | AC-024 | Leer `#logoSlot img` y las imágenes de `img/` en las dos copias | `naturalWidth > 0` en el logo; las ilustraciones y fotografías coinciden con las de `references/brand-assets/` | t25, t28 (sobre las versiones publicadas) |

## Regresión

El paquete es el **entorno** donde se ejecutan los 15 escenarios mínimos de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos), así que esta spec aporta el *smoke test* que debe pasar **antes** de ellos:

- **TC-001** (las dos copias abren por `file://` sin errores) y **TC-017** (orden de carga y envoltorios) son prerrequisito de los 15 escenarios.
- **TC-004** cubre el escenario 1 («un estudiante reserva un cubículo disponible») desde el punto de vista del runtime local.
- **TC-002** es el escenario 15 («celular de 390 px sin desplazamiento horizontal») medido sobre el paquete.
- **TC-014** protege la restricción «los datos de la demo no se mezclan con los de la plataforma» (ADR-010, PDR-003) y debe entrar en la suite.
- **TC-022** debe entrar como escenario nuevo: el comportamiento sin conexión no está hoy en la lista mínima.

La automatización de todos ellos sin rutas de sesión corresponde a la spec [022-regression-suite](../022-regression-suite/spec.md) (T-008, TD-011).
