# Spec 022 · Criterios de aceptación

> Formato Dado / Cuando / Entonces.
>
> **Estado de verificación: `No verificado` en todos.** La spec es `PROPOSED` y no hay implementación, así que no existe ni puede existir evidencia (`.claude/rules/testing.md`). Los scripts `t1`…`t28` de `references/verification-evidence/` son el insumo histórico, no la verificación de esta spec.
>
> Los casos de prueba están en [test-cases.md](test-cases.md).

| ID | FR | Criterio | Verificación |
|---|---|---|---|
| AC-001 | FR-001 | **Dado** el repositorio recién clonado, **cuando** ejecuto el comando único de pruebas documentado, **entonces** la suite corre sin editar ninguna ruta y `tests/package.json` no declara ningún rango de versión (`^`, `~`, `*`, `latest`) | No verificado |
| AC-002 | FR-002 | **Dado** el mismo repositorio en otra carpeta y en otro sistema operativo con Node 18+, **cuando** ejecuto el comando, **entonces** el resultado por caso es idéntico | No verificado |
| AC-003 | FR-003 | **Dado** el árbol `references/`, **cuando** termina una ejecución completa, **entonces** ningún archivo de `references/` cambió de contenido ni de fecha de modificación | No verificado |
| AC-004 | FR-004 | **Dado** `tests/package.json`, **entonces** sus dependencias son Playwright y `@axe-core/playwright` (más lo necesario para servir las librerías locales), cada una con versión exacta y anotada en `docs/engineering/security.md` | No verificado |
| AC-005 | FR-005 | **Dado** el informe de una ejecución completa, **entonces** hay al menos un caso ejecutado por cada nivel incluido —unitario, integración, end-to-end, regresión y accesibilidad— y ninguno de usabilidad con personas | No verificado |
| AC-006 | FR-006 | **Dado** los 15 escenarios de regresión mínimos, **entonces** cada uno tiene al menos una prueba automatizada que declara los `NNN/TC-xxx` que cubre, o un motivo escrito de por qué todavía no la tiene | No verificado |
| AC-007 | FR-007 | **Dado** la página cargada con el orden real de scripts, **cuando** corren las unitarias, **entonces** `stBase`, `stCell`, `rangeFree`, `validar`, `xInd`, `estadoRango`, `motivoTipo`, `conjunto`, `alternativas` y `facCanon` se evalúan con al menos un caso que cumple y uno que no cumple cada una | No verificado |
| AC-008 | FR-008 | **Dado** que `unificado.js` y `perfil-encuesta.js` envuelven su código en un IIFE, **cuando** la superficie `window.CRAI_*` no está disponible, **entonces** las unitarias de las cinco funciones privadas se omiten con el motivo «función privada del módulo» en lugar de dar por aprobado el nivel | No verificado |
| AC-009 | FR-009 | **Dado** un caso por cada regla BR-010…BR-021, **cuando** llamo a `validar`, **entonces** el texto devuelto coincide **carácter por carácter** con el mensaje de `003/spec.md`, y una sola letra distinta hace fallar la prueba | No verificado |
| AC-010 | FR-009 | **Dado** un conjunto fijo de respuestas y de reservas ficticias, **cuando** corren las unitarias de indicadores, **entonces** CSAT, NPS, CES y utilización coinciden con los valores esperados con **diferencia 0** | No verificado |
| AC-011 | FR-010 | **Dado** cualquier caso de interfaz, **cuando** corre en escritorio 1366 × 900 y en iPhone 13 emulado, **entonces** en ambos `document.documentElement.scrollWidth <= window.innerWidth + 1` y no hay ningún error de página | No verificado |
| AC-012 | FR-011 | **Dado** una ejecución completa, **cuando** reviso las peticiones de red, **entonces** ninguna sale hacia `cdnjs`, `googleapis` ni `gstatic`, y las pruebas de PDF, Excel y QR usan la copia local de qrcodejs 1.0.0, SheetJS 0.18.5, jsPDF 2.5.1 y AutoTable 3.8.2 | No verificado |
| AC-013 | FR-012 | **Dado** los datos que siembra la suite, **entonces** todos están rotulados como prueba, ninguno proviene de la versión publicada y al terminar cada caso la base queda sin esos registros | No verificado |
| AC-014 | FR-013 | **Dado** la ejecución por `file://` con `localStorage` aislado, **entonces** los casos de concurrencia y de reglas de acceso se omiten mostrando el motivo; **cuando** se ejecutan contra una base compartida autorizada, **entonces** sí se ejecutan y su resultado se informa aparte | No verificado |
| AC-015 | FR-014 | **Dado** el código de `tests/`, **cuando** busco `rqDlg`, `rqBox`, `rqCss`, `rqBtn`, `rqA` o `rqGo`, **entonces** solo aparecen en aserciones de **ausencia**, nunca como elemento con el que se interactúa | No verificado |
| AC-016 | FR-015 | **Dado** el inventario de selectores, **cuando** cambio el valor de uno, **entonces** todas las pruebas que lo usan cambian con él y ningún selector literal aparece repetido en dos archivos de prueba | No verificado |
| AC-017 | FR-016 | **Dado** la prueba de orden de carga, **cuando** intercambio dos etiquetas `<script>` de `index.html` en la copia de trabajo, **entonces** la prueba falla indicando el orden esperado (R-05) | No verificado |
| AC-018 | FR-017 | **Dado** el prototipo vigente, **cuando** ejecuto la suite sin servidor de aplicación, sin base de datos y sin ninguna decisión de ADR-006, **entonces** el núcleo obligatorio se ejecuta completo | No verificado |
| AC-019 | FR-018 | **Dado** una ejecución con un caso del núcleo que falla, **entonces** el informe nombra el caso y su `NNN/TC-xxx`, el comando termina con código distinto de 0 y el fallo se reporta sin modificar la prueba | No verificado |
| AC-020 | FR-019 | **Dado** una ejecución que verifica criterios de otra spec, **entonces** queda evidencia en `specs/NNN-*/evidence/` con script, fecha, entorno y resultado, y una línea en `docs/handoff/progress.md` | No verificado |
| AC-021 | NFR-002, NFR-003 | **Dado** dos ejecuciones consecutivas sin cambiar nada, **entonces** el resultado por caso es el mismo, y los casos que dependen de la hora fijan el reloj en lugar de usar la hora real | No verificado |
| AC-022 | NFR-004 | **Dado** el código de pruebas, los datos sembrados y las capturas guardadas como evidencia, **entonces** ninguno contiene nombres, identificaciones, correos ni credenciales reales | No verificado |
