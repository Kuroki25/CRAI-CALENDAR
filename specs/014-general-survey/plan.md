# Spec 014 · Plan técnico

> Describe **cómo se implementó** en el prototipo (2026-12-04) y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Dos archivos nuevos al final del orden de carga, **sin tocar** `base.js`, `modulos.js` ni `perfil-encuesta.js` (ADR-005, NFR-004): `enc-general-def.js` con la definición como dato, y `encuesta-general.js` con el asistente, la reanudación, las vistas de resultados, la exportación y sus estilos.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Definición | `window.CRAI_EG_DEF`: la encuesta completa como **dato**, no como código, con `secciones`, `preguntas`, `asistente: true`, `perfilDinamico: true` y `versionPreguntas` | FR-001, FR-002, FR-025 |
| Activación | Envoltorio de `xEncPreguntas`: si `esAsistente(e)` se usa el asistente propio; si no, el motor genérico. Una sola condición, sin bifurcar el módulo de experiencia | FR-001, FR-003 |
| Pasos | `pasosDe(e)` cruza `secciones` con las preguntas activas y descarta las secciones vacías: el número de pasos sale de los datos, no de una constante | FR-002, FR-003, FR-004 |
| Bloques | `bloques(qs)` agrupa las filas de una misma `matriz` en un bloque y cuelga los `sub` del bloque de su número. Una pregunta numerada es un bloque visual | FR-006, FR-007, FR-009 |
| Escalas | Constantes `LIK`, `FREC` y `VAL5`; `opcionesDe` para el asistente y un envoltorio de `qOpts` para que el motor y sus resultados entiendan los tipos nuevos. `XQT` se amplía con `frecuencia` y `valor5` | FR-010, FR-011 |
| Lectura y validación | `leer(form, qs, ans)` y `validar(form, qs, ans)` son funciones aparte que trabajan sobre un objeto `ans` en memoria; la visibilidad se delega en `xVisible` del motor para no duplicar la regla | FR-012, FR-013 |
| Persistencia | `guardar(extra)` escribe `respuestas/{uid}.items[rid]` con `respuestas`, `paso` y `actualizado` por `S.db.doc(...).update`. Las respuestas no visibles se normalizan a `null` | FR-014, FR-016, NFR-005 |
| Reanudación | Envoltorio de `xEncIntro` que inserta `.eg-resume` dentro de `#xin` **después** de que `introPerfil` pinta el formulario. Depende del orden de carga (R-05) | FR-015 |
| Envío | `#egFin` revisa todas las secciones antes de enviar y marca `completa: true` con `finalizada` | FR-017, FR-018 |
| Resultados | `window.CRAI_EG = {vistas, vista, exportar}`: la pestaña `xperfiles` de `perfil-encuesta.js` las consume solo si el objeto existe, así que el panel sigue funcionando sin este módulo | FR-021, FR-022 |
| Exportación | `exportar(L, fmt, F)` sobre las respuestas ya filtradas por el panel; CSV con BOM por `S.downloads.save`, Excel con `window.XLSX` si está disponible | FR-023 |
| Separación de versiones | Las vistas filtran respuestas con identificadores `g*`; las de la versión anterior quedan visibles en «Perfiles» y en Encuestas | FR-024, FR-025 |
| Estilos | Bloque `<style id="egCss">` inyectado por el módulo, con prefijo `eg-` y solo tokens de `:root`. Las matrices pasan a tarjetas por debajo de 720 px | FR-008, NFR-002 |
| Versiones locales | `migrar(n)` reescribe `encuestas/enc-general` solo si la copia guardada en el navegador todavía no tiene `asistente` | A4 |

## Riesgos y deuda

- **R-05 · orden de carga.** `enc-general-def.js` debe cargarse antes de `encuesta-general.js`, y los dos después de `perfil-encuesta.js`: el envoltorio de `xEncIntro` de este módulo tiene que quedar por fuera del de `introPerfil` para encontrar `#xin` ya pintado.
- **Q-023 · integridad.** El editor de administración no maneja `seccionId`, `matriz`, `fila`, `sub` ni `na`. Guardar `enc-general` desde el editor puede dejar la encuesta sin secciones; no hay protección en el código.
- **Q-008 · validez.** Mientras las preguntas 10 a 13 sigan con escala de servicio, el CSAT y la vista «Satisfacción por aspecto» mezclan calidad con acuerdo.
- **Q-013 · duplicados.** Sin control de periodo, los resultados pueden contener varias respuestas de la misma persona, lo que sesga los porcentajes sin que el panel lo advierta.
- **TD-001 · catálogos.** Los programas, las facultades y las dependencias del perfil vienen de `datos-catalogo.js` (spec [021](../021-catalog-single-source/spec.md)).
- **TD-011 · sin suite.** Los scripts t14, t15 y t16 son evidencia histórica con rutas de sesión, no una suite mantenida.
- **Dependencia externa.** El Excel depende de `window.XLSX` desde CDN; el CSV no depende de nada externo.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-012 en adelante.

1. Decidir Q-008 (escala de las preguntas 10 a 13) y, si cambia, definir cómo se separan las respuestas ya recogidas de las nuevas (FR-025).
2. Decidir Q-013 (límite semestral) y, si se aplica, dónde se valida y qué ve quien ya respondió.
3. Decidir Q-023 (bloquear la edición de `enc-general` desde el editor) y, si se aprueba, implementar la protección.
4. Resolver las tres preguntas sin `Q` asignada de [spec.md](spec.md#preguntas-abiertas-de-esta-spec): el servicio que se pide al inicio, la obligatoriedad de P15 y P16, y la renovación de la vigencia.
5. Verificar los AC sin evidencia y automatizar los casos de [test-cases.md](test-cases.md) dentro de la suite versionada (spec [022](../022-regression-suite/spec.md)).
6. Auditoría de accesibilidad del asistente y de las matrices.
7. Anotar en `docs/engineering/security.md` la validación en servidor del avance guardado: solo el dueño puede escribir su `rid` y no se puede marcar `completa` sin las obligatorias.
8. Completar la forma de la respuesta en `docs/architecture/data-model.md` con `paso` y `actualizado`, que hoy no figuran.
