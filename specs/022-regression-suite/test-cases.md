# Spec 022 · Casos de prueba

> Casos para los criterios de [acceptance-criteria.md](acceptance-criteria.md). Son casos **sobre la suite misma**: los casos del producto son los `NNN/TC-xxx` de cada spec, mapeados abajo.
>
> **Entorno de referencia:** copia de trabajo del paquete local (`plataforma/index.html` y `demo/index.html`) por `file://` y `prototipo-unificado/` servido en `http://localhost:8765`, con Playwright (Chromium), **CDN y fuentes externas bloqueadas**, escritorio de 1366 × 900 e iPhone 13 emulado. Instrucciones vigentes en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real y datos **ficticios rotulados** creados por la propia prueba (por ejemplo «Sala de prueba QA», «Usuaria de prueba CRAI»). Nunca datos de la versión publicada ni datos personales reales (SEC-06, Q-019).
>
> **Evidencia:** la columna va vacía en todos los casos. No existe suite (TD-011) y los scripts `t1`…`t28` verifican el producto, no esta spec.
>
> **Selectores reales verificados por grep para esta spec** (los demás los aportan las specs responsables, que ya los verificaron):
> - flujo unificado (`js/unificado.js`): `#ufTipo`, `.u-go`, `#ugrid`, `#uGridMsg` (líneas 486, 488), `#uSbGo` (523, 527), `#uRec` (534), `#uRecA` (548, 551), `#uRecGo` (549, 551);
> - funciones globales: `stBase` (`base.js:157`), `stCell` (167), `rangeFree` (168), `validar` (349), `xInd` (`modulos.js:325`);
> - funciones privadas de su IIFE: `estadoRango` (`unificado.js:92`), `motivoTipo` (105), `conjunto` (116), `alternativas` (445), `facCanon` (`perfil-encuesta.js:17`);
> - superficies ya expuestas: `window.CRAI_FIN_RESERVA`, `window.CRAI_PERFIL_ENCUESTA` (`{CAT, campoDe, usaPerfil}`), `window.CRAI_EG`, `window.CRAI_RT`, `window.CRAI_LOCAL_API`;
> - **selectores retirados que no se deben usar** (módulo `recomendaciones.js`, ADR-012, TD-009): `#rqDlg`, `#rqBox`, `#rqCss`, `#rqBtn`, `#rqA`, `#rqGo`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Clonar el paquete en una ruta nueva; ejecutar el comando único desde `tests/`; leer `package.json` | La suite arranca sin editar rutas; ningún valor de `dependencies` o `devDependencies` contiene `^`, `~`, `*` ni `latest` | — |
| TC-002 | AC-002 | Ejecutar la suite en Windows y en Linux con Node 18+ y comparar los informes | Mismo resultado por caso; ninguna ruta absoluta en el código de pruebas | — |
| TC-003 | AC-003 | Calcular el hash de los archivos de `references/` antes y después de una ejecución completa | Hashes idénticos; la copia de trabajo vive en el directorio ignorado | — |
| TC-004 | AC-004 | Listar las dependencias declaradas y compararlas con la tabla «Dependencias» de `docs/engineering/security.md` | Solo Playwright, `@axe-core/playwright` y lo necesario para servir las librerías locales; todas registradas con su versión | — |
| TC-005 | AC-005 | Ejecutar la suite completa y agrupar el informe por nivel | Al menos un caso por nivel incluido; cero casos de usabilidad con personas | — |
| TC-006 | AC-006 | Recorrer el mapa de abajo y comprobar que cada escenario 1…15 tiene una prueba o un motivo escrito | 14 escenarios con prueba; el 12 con el motivo «spec 015 sin redactar» | — |
| TC-007 | AC-007, AC-009 | Unitaria: `validar(r, s, p, pers)` con un caso por regla BR-010…BR-021 y comparación exacta de cadenas; repetir alterando una letra del mensaje esperado | Todos coinciden; la variante con una letra distinta falla | — |
| TC-008 | AC-007 | Unitaria: `stBase(r, fecha, 360)`, `stCell(r, fecha, 600, 60)` y `rangeFree(r, fecha, 600, 660)` con la franja `1045` ocupada | `na`, `res` y `false`; con el recurso libre, `ok`, `ok` y `true` (equivale a `002/TC-006`, `002/TC-007`, `002/TC-008`) | — |
| TC-009 | AC-007, AC-008 | Evaluar en la página `typeof estadoRango`, `typeof conjunto`, `typeof motivoTipo`, `typeof alternativas` y `typeof facCanon` | Hoy los cinco dan `'undefined'`: son privados de su IIFE. Con la superficie de FR-008 expuesta, se alcanzan por `window.CRAI_UNIFICADO` y `window.CRAI_PERFIL_ENCUESTA`; sin ella, el caso se omite con el motivo escrito | — |
| TC-010 | AC-010 | Unitaria: `xInd` sobre el conjunto fijo de `009/TC-019`, `009/TC-020` y `009/TC-021`, y las agregaciones de `008/TC-027` | Diferencia 0 en CSAT, NPS, CES y en los indicadores de utilización | — |
| TC-011 | AC-011 | Ejecutar un caso de interfaz en los dos perfiles y medir `scrollWidth` frente a `innerWidth`; recoger `pageerror` | `scrollWidth <= innerWidth + 1` en ambos; ningún error de página | — |
| TC-012 | AC-012 | Registrar todas las peticiones de una ejecución completa; ejecutar además los casos de PDF, Excel y QR | Ninguna petición a `cdnjs`, `googleapis` ni `gstatic`; jsPDF 2.5.1, AutoTable 3.8.2, SheetJS 0.18.5 y qrcodejs 1.0.0 resueltos desde la copia local | — |
| TC-013 | AC-013 | Volcar la base del runtime después de cada caso; buscar los rótulos de prueba | Cada registro sembrado está rotulado; la base queda sin esos registros al cerrar el contexto; ningún dato proviene de la versión publicada | — |
| TC-014 | AC-014 | Ejecutar el grupo `compartida/` por `file://` y luego contra una base compartida autorizada | Por `file://`: omitido con el motivo «requiere base compartida». Contra la base compartida: se ejecuta y se informa aparte | — |
| TC-015 | AC-015 | Buscar `rqDlg`, `rqBox`, `rqCss`, `rqBtn`, `rqA` y `rqGo` en `tests/` | Solo aparecen en aserciones de ausencia (como hace `t25`), nunca en un `click`, `check` o `waitFor` | — |
| TC-016 | AC-016 | Cambiar el valor de un selector del inventario por uno inexistente y ejecutar | Fallan todas las pruebas que lo usan y ninguna otra; ningún archivo repite el selector literal | — |
| TC-017 | AC-017 | En la copia de trabajo, intercambiar `unificado.js` y `fin-reserva.js` en `index.html`; ejecutar la prueba de orden de carga | Falla indicando el orden esperado (`datos-catalogo` → `runtime-local` → `base` → `modulos` → `unificado` → `fin-reserva` → `perfil-encuesta` → `enc-general-def` → `encuesta-general`) y qué envoltorio no quedó aplicado | — |
| TC-018 | AC-018 | Ejecutar el núcleo obligatorio sin ningún servicio de servidor ni base de datos | Se ejecuta completo; ninguna prueba espera una API ni credenciales | — |
| TC-019 | AC-019 | Alterar un comportamiento del prototipo en la copia (por ejemplo, permitir confirmar sin aceptar las recomendaciones) y ejecutar | Falla el caso del escenario 10 citando `001/TC-017`; el comando termina con código distinto de 0 | — |
| TC-020 | AC-020 | Ejecutar los casos de una spec concreta y revisar su carpeta de evidencia | `specs/NNN-*/evidence/` con el script, la fecha, el entorno y el resultado; una línea nueva en `docs/handoff/progress.md` | — |
| TC-021 | AC-021 | Ejecutar la suite dos veces seguidas; revisar los casos que dependen de la hora | Mismo resultado; los casos de tolerancia y de franjas pasadas fijan el reloj (`page.clock`), como pide `005/test-cases.md` | — |
| TC-022 | AC-022 | Revisar el código de pruebas, los datos sembrados y las capturas de evidencia | Ningún nombre, identificación, correo ni credencial real; los nombres ficticios están rotulados | — |

## Mapa de regresión: los 15 escenarios mínimos → `TC` de las specs

Núcleo obligatorio (FR-006). Fuente de los escenarios: [testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos), derivados de S01 §23.

| # | Escenario mínimo | Spec responsable | Casos que lo cubren | Evidencia histórica | Corre por `file://` |
|---|---|---|---|---|---|
| 1 | Un estudiante reserva un cubículo disponible | 003 (entrada: 001) | `003/TC-001`, `003/TC-003`, `003/TC-008`, `003/TC-009`, `003/TC-013`; `001/TC-001`, `001/TC-016` | t25, t26, t27, t28 (parcial) | Sí |
| 2 | Otro usuario intenta la misma franja → conflicto | 003 | `003/TC-010` (escritura), `002/TC-012` (lectura), `001/TC-020` (aviso), `004/TC-005` (pendiente) | — | **No** |
| 3 | Sala en grupo con personas ≤ capacidad; con más → error | 003 | `003/TC-005`, `003/TC-007`; asistentes reales: `005/TC-008` | t25, t26 (parcial) | Sí |
| 4 | Bloqueo por mantenimiento → no reservable | 007 | `007/TC-006`, `007/TC-011`, `007/TC-012`; disponibilidad: `002/TC-009`; equipos: `006/TC-019`, `006/TC-020` | — | Sí |
| 5 | Cancelación ≥ 30 min antes; dentro del límite el botón no aparece | 003 | `003/TC-014`, `003/TC-015`; estado pendiente: `004/TC-011` | — | Sí |
| 6 | Capacitaciones o Digicampus → pendiente → aprobar o rechazar | 004 | `004/TC-001`, `004/TC-003`, `004/TC-008`, `004/TC-009`, `004/TC-010` | — | Sí (historial `por:` solo en `plataforma/`) |
| 7 | Ingreso con código; procesar inasistencias tras la tolerancia | 005 | `005/TC-002`, `005/TC-007`, `005/TC-011`, `005/TC-013`, `005/TC-014`, `005/TC-015` | — | Sí (con reloj controlado) |
| 8 | Límites por día y semana según el tipo de usuario | 003 | `003/TC-007`; caso con pendiente: `004/TC-006` | — | Sí |
| 9 | Duración por encima del máximo → aviso con ajuste, sin recorte silencioso | 001 | `001/TC-005`, `001/TC-014`; mensaje de `validar`: `003/TC-007` | — | Sí |
| 10 | Recomendaciones no aceptadas → no se confirma; aceptadas → se guardan con su versión | 001 | `001/TC-016`, `001/TC-017`, `001/TC-018`; aviso en el formulario: `003/TC-006` | t8, t25, t28 (**no** t9: selectores retirados) | Sí |
| 11 | Encuesta de reserva: solo reservas terminadas no canceladas; una por reserva | 013 | `013/TC-001`, `013/TC-003`, `013/TC-008`, `013/TC-011`, `013/TC-012`, `013/TC-015`, `013/TC-016` | t17, t18; t12 solo en sus pasos 1–4 y 9–12 | Sí |
| 12 | Perfil: cambiar de tipo borra el dato anterior y se sincroniza en los tres lugares | **015 (sin redactar)** | **PENDIENTE:** no hay `TC` que citar. Comportamiento definido en BR-059 | t19, t20, t21, t26, t27 | Sí |
| 13 | Filtros de informes por programa, facultad y servicio, y PDF con nombres completos | 012 | `012/TC-001`, `012/TC-003`, `012/TC-004`, `012/TC-005`, `012/TC-008`, `012/TC-009`; filtro del motor: `009/TC-022` | t22, t23, t24 | Sí (con jsPDF y SheetJS locales) |
| 14 | Nueva categoría creada en administración aparece sin cambiar código | 007 | `007/TC-007`; vista pública: `002/TC-001`, `002/TC-002`; encuestas: `009/TC-018`; informes: `012/TC-007` | — | Sí |
| 15 | Celular (390 px): sin desplazamiento horizontal; la grilla se desplaza dentro de su caja | transversal | `001/TC-013`, `003/TC-020`, `006/TC-024`, `007/TC-023`, `008/TC-026`, `010/TC-030`, `013/TC-026` | t25, t28 | Sí |

## Funciones puras: alcance real

El criterio 3 de equivalencia funcional exige **diferencia 0** en los indicadores tras migrar; el criterio 2, los **mismos mensajes**. Estas funciones son la forma más económica de fijarlos.

| Función | Archivo:línea | Alcance hoy | Caso que la prueba |
|---|---|---|---|
| `stBase` | `base.js:157` | Global (`base.js` no es un IIFE) | `002/TC-007`, `002/TC-008` |
| `stCell` | `base.js:167` | Global | `002/TC-007` |
| `rangeFree` | `base.js:168` | Global | `002/TC-006` |
| `validar` | `base.js:349` | Global | `003/TC-007` |
| `xInd` | `modulos.js:325` | Global | `009/TC-019`, `009/TC-020`, `009/TC-021` |
| `estadoRango` | `unificado.js:92` | **Privada** del IIFE | `001/TC-011` |
| `motivoTipo` | `unificado.js:105` | **Privada** | `001/TC-005` |
| `conjunto` | `unificado.js:116` | **Privada** | `001/TC-007`, `001/TC-008` |
| `alternativas` | `unificado.js:445` | **Privada** | `001/TC-012` |
| `facCanon` | `perfil-encuesta.js:17` | **Privada** (el módulo solo expone `CAT`, `campoDe`, `usaPerfil`) | `012/TC-008` |

Las cinco privadas **no son alcanzables** hoy ni desde Node ni desde `page.evaluate`: `001/TC-011`, `001/TC-012` y `012/TC-008` se describen como «unitaria» pero no se pueden ejecutar como tal sin FR-008.

## Evidencia que no se reaprovecha

| Script | Problema | Qué queda en pie |
|---|---|---|
| `t9` | Interactúa con `#rqA`, `#rqGo`, `#rqDlg` y `#rqBox` del retirado `recomendaciones.js` (ADR-012, TD-009) | Nada del tramo de recomendaciones: hay que reescribirlo con `#uRec`, `#uRecA`, `#uRecGo` |
| `t10`, `t11` | Leen `rqBox`, `rqCss` y `rqDlg` solo como booleanos: no fallan, pero su aserción quedó vacía | El resto (formulario, `#tInfo`, grilla `#grid`) sigue siendo válido |
| `t25` | Correcto: comprueba la **ausencia** de `#rqDlg` | Modelo a seguir para las aserciones de retiro |
| `t12` | Su tramo de encuesta usa `.fr-star` y `[name=q2]`…`[name=q5]`, reemplazados por las 9 preguntas | Pasos 1–4 y 9–12 (`013/T-019`) |
| Todos | Rutas del directorio de la sesión del 2026-12-04 (`paquete/CRAI-Reserva-UAO/…`, `localhost:8765`, `shots/`) | El patrón de bloqueo de red y de servido local de jsPDF (`t24`) |

La tabla «Cobertura de la evidencia conservada» de `testing-strategy.md` atribuye a t9–t11 la cobertura de F-15: esa fila debe corregirse (tarea T-019).

## Casos que no corren por `file://`

Con `localStorage` aislado no hay dos usuarios: `001/TC-020`, `002/TC-012`, `003/TC-010`, `003/TC-011`, `003/TC-021`, `004/TC-005` y `010/TC-028`. Van al grupo `compartida/`, omitidos con motivo (FR-013). Acotación propuesta: probar el *lease* en una sola página forzando un `holder` ajeno (`003/TC-011`) mientras no haya base compartida autorizada.

## Suite extendida propuesta (no obligatoria)

Ampliaciones que ya propusieron sus specs y que el CRAI debe priorizar (T-025): `005/TC-014`, `005/TC-015`; `006/TC-002`, `006/TC-013`, `006/TC-016`; `008/TC-018`, `008/TC-019`, `008/TC-020`, `008/TC-022`, `008/TC-027`; `009/TC-009`, `009/TC-013`, `009/TC-014`, `009/TC-015`, `009/TC-019`…`009/TC-021`, `009/TC-024`; `010/TC-003`, `010/TC-008`, `010/TC-011`, `010/TC-012`, `010/TC-023`, `010/TC-024`; `011/TC-003`, `011/TC-005`, `011/TC-006`, `011/TC-008`, `011/TC-011`; `012/TC-015` (no regresión del defecto de Q-017); y los casos de accesibilidad `001/TC-022`, `002/TC-019`, `004/TC-015`, `010/TC-029`.

## Regresión

Los casos de esta spec (TC-001…TC-022) **no** son escenarios del producto: verifican la suite. El núcleo obligatorio de regresión son los 15 escenarios del mapa anterior. `TC-017` (orden de carga) y `TC-019` (el fallo se detecta y rompe el comando) son los dos casos que no pueden omitirse nunca: sin ellos la suite no protege contra R-05 ni sirve como criterio de equivalencia.
