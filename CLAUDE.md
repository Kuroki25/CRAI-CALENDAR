# CRAI Reserva UAO

Plataforma web del CRAI-Biblioteca de la Universidad Autónoma de Occidente (Cali) para **reservar espacios** (9 tipos, 63 recursos, 3 pisos) y **gestionar la experiencia del usuario**: encuestas CSAT, NPS y CES, casos con radicado, indicadores y planes de acción. Una sola aplicación con dos módulos integrados. **Calendarios CRAI** (agendar atención con funcionarios y consultar eventos) es otra aplicación, con frontend y administración propios; ambas se presentan desde un punto de acceso común (PDR-034, PDR-035).

## Estado (2026-12-13)

- Existe un **prototipo funcional** de Reserva en HTML, CSS y JS sin framework: plataforma estable, demo, prototipo, paquete descargable con runtime en `localStorage` y `app/` en GitHub Pages (ADR-013).
- Existe un **prototipo integrado local** (`CRAI-App-Local/`, **fuera de este repositorio**): Reserva + **Calendario CRAI** + capa `fusion/` (Asesorías, cuentas de demostración, sesiones de uso de computadores simuladas, reporte de fallos, Calendario de actividades). Specs 026–029; arquitectura en `docs/architecture/integrated-prototype.md`. No se migra al repositorio sin instrucción del equipo (Q-064).
- **No hay producción institucional.** SSO, PostgreSQL y SMTP están preparados como esquemas, sin ejecutar.
- **Arquitectura aprobada (2026-12-13):** backend NestJS modular **compartido** por las dos aplicaciones, PostgreSQL con esquemas por módulo, identidad común y permisos por aplicación (ADR-019, ADR-021); frontend de Calendarios CRAI con React y TypeScript (ADR-020), versiones por fijar. Alojamiento y operación los define la Dirección de Tecnología. El frontend de Reservas CRAI sigue sin decidir (ADR-006). Requisitos en la spec 030.
- El estado por funcionalidad está en `docs/product/project-status.md`; la última sesión y la próxima tarea, en `docs/handoff/progress.md`.

## Prioridades actuales

1. Revisión de este paquete con el CRAI y respuesta a las preguntas de prioridad A (`docs/handoff/open-questions.md`), en especial Q-064 (línea base de Reserva).
2. Aprobación formal y cierre de la spec 001, flujo unificado (`specs/001-unified-availability/`).
3. Suite de regresión versionada antes de cualquier refactorización.
4. Única fuente de verdad de catálogos (TD-001).

## Restricciones críticas

Fuente: `docs/product/business-context.md`.

- No inventar cifras, plazos legales, ubicaciones, integraciones, requisitos ni resultados de prueba. Lo que falte se registra como `Q-xxx`.
- No redibujar ni recolorear el logotipo; no sustituir las ilustraciones ni las fotos originales.
- No usar planos genéricos ni inventar la ubicación de los espacios.
- No mostrar datos personales en vistas públicas (Ley 1581 de 2012). Nada de datos personales reales en código, documentos, pruebas o capturas. Las fotos del personal del CRAI no se versionan en el repositorio (constancia de autorización confirmada, Q-062).
- Los commits, PR y documentos no atribuyen autoría a herramientas de IA.
- El prototipo integrado es la referencia del modelo de funcionamiento: lo observado en él no es un requisito aprobado; no se elimina, amplía ni rediseña por suposición; si algo no se puede determinar, se pide una demostración (PDR-036).
- No simular el envío de correos. No afirmar que una integración funciona sin credenciales, API y autorización.
- No crear aplicaciones paralelas ni duplicar funcionalidades, tablas, preguntas o procesos de reserva.
- Los datos ficticios solo en la demo, rotulados como tales.
- **Versión estable protegida:** solo cambia por instrucción explícita del equipo CRAI; las propuestas se prueban antes en el prototipo o la demo.
- `references/` es de **solo lectura**: son los originales.

## Cómo trabajamos (SDD)

Context → Specify → Clarify → Plan → Tasks → Implement → Verify → Review → Document.

- El detalle está en `docs/engineering/development-workflow.md` y los principios, en `specs/constitution.md`.
- Toda funcionalidad nueva o cambio de comportamiento tiene una spec en `specs/NNN-nombre/`. El índice y el mapa `F-xx` → spec están en `specs/README.md`; las specs 001 a 016 documentan lo ya implementado, así que **antes de especificar algo, revisa si ya tiene spec**.
- No implementes con ambigüedades críticas de negocio, seguridad o arquitectura: pregunta. Las decisiones menores y reversibles se toman documentando el supuesto.
- Identificadores: `F-` funcionalidad, `BR-` regla, `PDR-` decisión de producto, `ADR-` decisión técnica, `Q-` pregunta, `TD-` deuda, `R-` riesgo, `SEC-` hallazgo de seguridad. Dentro de una spec: `FR-`, `NFR-`, `AC-`, `TC-`, `T-`.
- Estados: `APPROVED`, `IMPLEMENTED`, `VERIFIED` (indicando el entorno), `PROPOSED`, `PENDING`, `DEPRECATED`, `UNKNOWN`. Lo implementado no está aprobado ni verificado por ese solo hecho.
- Skills disponibles: `create-spec`, `plan-feature`, `implement-feature`, `verify-feature`, `review-ui-ux`, `update-context`, `prepare-handoff`.

## Principios de arquitectura

- Capas separables: interfaz, reglas, persistencia, autenticación, notificaciones y reportes. Hoy la frontera de datos es `claude.use('db'|'user'|'assets'|'downloads')` (ADR-003).
- La base no se modifica: los módulos la extienden envolviendo funciones (ADR-005). El orden de carga importa (R-05).
- Toda regla que proteja recursos o datos debe tener prevista su validación en el servidor (`docs/engineering/security.md`).
- Los catálogos son datos administrables, no código (TD-001 es la excepción heredada).

## Identidad

Vinotinto `#7B1C34` como color de marca; rojo `#D50032` solo para la acción clave «Reservar espacio» (decisión del rojo pendiente: Q-003); blanco cálido; Hanken Grotesk. Se trata al usuario de tú, en español de Colombia, con el vocabulario fijo. Tokens en `docs/design/design-system.md`; tono en `docs/design/ux-guidelines.md`.

## Convenciones verificadas en el código

- JS clásico sin módulos. Estado global `S` (base) y `S.u` (flujo unificado). Render con `innerHTML` y **siempre `esc()`** para los datos.
- Prefijos CSS: sin prefijo (base), `u-`, `uf-`, `qres-` (unificado), `fr-` (fin de reserva), `pf-`, `pr-` (perfil), `eg-` (encuesta general).
- Franjas de 15 minutos (`BASE`); ocupación en `ocupacion/{recursoId}__{fecha}`.
- Códigos: reserva `CR-AAMMDD-XXXXX`; caso `CRAI-AAAA-NNNNN`; evaluación de reserva `fr-<código>`.
- Borrado lógico (`activo`, `eliminado`); nunca se borra el histórico.
- Textos de interfaz en español con tildes; los botones dicen la acción.

## Comandos

El prototipo no tiene `package.json`, compilación, linter ni suite de pruebas versionada (TD-011).

- **Calendarios CRAI (aplicación real):** `plataforma/` (ADR-022). Cómo levantarla y probarla, en `plataforma/README.md`; resultados en `docs/engineering/testing-strategy.md#calendarios-crai-plataforma`.
- **Ver el prototipo:** abrir `references/original-prototype/paquete-CRAI-Reserva-UAO/plataforma/index.html` (o `demo/index.html`) en un navegador por `file://`.
- **Prototipo modular:** servir `references/original-prototype/prototipo-unificado/` con `python3 -m http.server 8765`.
- **Evidencia de pruebas:** scripts de Playwright en `references/verification-evidence/`, que requieren adaptar las rutas. Ver `docs/engineering/testing-strategy.md#cómo-reejecutarlos`.
- **Prototipo integrado:** en `CRAI-App-Local/`, `python -m http.server 8777 --bind 127.0.0.1` (o `abrir.cmd`). Suites en `specs/026…028/evidence/` con `PW=<ruta a playwright> node <script>` (`docs/engineering/testing-strategy.md#prototipo-integrado-local`).

## Dónde buscar según la tarea

| Tarea | Lee primero |
|---|---|
| Saber qué especificaciones existen | `specs/README.md` (índice y mapa `F-xx` → spec) |
| Entender el producto o el alcance | `docs/product/product-context.md`, `scope.md` |
| Reglas de reserva, encuestas o casos | `docs/product/business-rules.md` |
| Por qué se decidió algo | `docs/product/product-decisions.md`, `docs/architecture/technical-decisions.md` |
| Interfaz, colores, componentes | `docs/design/design-system.md`, `component-inventory.md`, `brand-identity.md` |
| Flujos y navegación | `docs/design/user-flows.md` |
| Búsqueda y disponibilidad | `specs/001-unified-availability/spec.md`, `docs/architecture/shared-state.md` |
| Código del prototipo | `docs/architecture/current-architecture.md`, luego `references/original-prototype/prototipo-unificado/js/` |
| Prototipo integrado, Calendario CRAI, cuentas, sesiones de uso | `docs/architecture/integrated-prototype.md`, specs 026–029 |
| Calendarios CRAI en producción | `specs/030-calendarios-crai-plataforma/`, ADR-019, ADR-020, ADR-021, PDR-037…PDR-042 |
| Datos y persistencia | `docs/architecture/data-model.md`, `domain-model.md` |
| Seguridad o privacidad | `docs/engineering/security.md` |
| Pruebas | `docs/engineering/testing-strategy.md` |
| Migración o producción | `docs/engineering/migration-strategy.md`, `docs/handoff/prototype-inventory.md` |
| Qué falta decidir | `docs/handoff/open-questions.md` |
| De dónde sale un dato | `docs/handoff/source-map.md` |

Lee solo lo necesario para la tarea; no cargues todo el repositorio.

## Tarea terminada

1. Cumple sus AC con evidencia guardada (script, fecha, entorno).
2. No rompe los escenarios de regresión.
3. Probó permisos con un rol autorizado y uno no autorizado.
4. Respeta la identidad, la usabilidad en escritorio y celular y la accesibilidad (WCAG 2.1 AA).
5. Los NFR aplicables tienen medición o quedan como «no medido»; lo planificado no se reporta como ejecutado.
6. Están actualizados `project-status.md`, el registro de decisiones y las preguntas.
7. Hay una entrada nueva en `docs/handoff/progress.md`, con versiones si se publicó algo.

## Mantener el contexto al día

- Un hecho, un lugar: actualiza el documento responsable y cita por ID en lugar de copiar.
- Al cerrar una sesión, usa la skill `prepare-handoff`. Tras una decisión o un cambio, usa `update-context`.
- La memoria automática de un agente no es una decisión oficial: lo oficial está versionado en `docs/`.
- Si este archivo supera unas 200 líneas, mueve el detalle a `docs/` y deja aquí la referencia.
