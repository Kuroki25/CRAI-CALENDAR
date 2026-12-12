# Índice de especificaciones

> Responsabilidad: mapa único de las especificaciones del proyecto y su correspondencia con las funcionalidades `F-xx` de [../docs/product/project-status.md](../docs/product/project-status.md). Este archivo **no** repite el estado de cada funcionalidad ni las reglas: cita por ID.
>
> Los principios están en [constitution.md](constitution.md) y el flujo de trabajo, en [../docs/engineering/development-workflow.md](../docs/engineering/development-workflow.md).

## Cómo leer este índice

Cada spec vive en `specs/NNN-nombre/` y describe **una capacidad** del producto. Una funcionalidad `F-xx` tiene exactamente una spec responsable; las demás la citan como `NNN/FR-xxx` y no la duplican (constitución, artículos 10 y 11).

**Estado de la spec** (distinto del estado de la implementación):

| Estado | Significado |
|---|---|
| `APPROVED` | Revisada y aprobada por el equipo CRAI |
| `PENDING` | Redactada; falta la aprobación del equipo CRAI |
| `PROPOSED` | Propuesta de trabajo futuro, sin aprobación ni implementación |
| `BLOCKED` | No se puede cerrar sin un insumo externo (pregunta `Q-xxx` o decisión `ADR`) |

**Procedencia.** Las specs 001 a 016 se escribieron **a posteriori** sobre un prototipo que ya funciona: documentan lo que existe, con su código y su evidencia. Las specs 017 a 023 describen trabajo **no implementado**. Que algo esté implementado no significa que esté aprobado ni verificado (development-workflow, «Estados»).

## Especificaciones

### Módulo de reservas

| Spec | Capacidad | Funcionalidad | Estado de la spec | Implementación |
|---|---|---|---|---|
| [001-unified-availability](001-unified-availability/spec.md) | Consulta unificada de disponibilidad: un buscador, dos representaciones, un solo proceso de reserva | F-20, F-15 | `PENDING` (Q-001) | IMPLEMENTED, VERIFIED (prototipo) |
| [002-catalog-availability](002-catalog-availability/spec.md) | Catálogo administrable y motor de disponibilidad en franjas de 15 min | F-01 | `PENDING` | IMPLEMENTED |
| [003-reservation-booking](003-reservation-booking/spec.md) | Crear, confirmar y cancelar una reserva, con sus validaciones y su código | F-02, F-05, F-06 | `PENDING` | IMPLEMENTED, VERIFIED (prototipo) |
| [004-approval-workflow](004-approval-workflow/spec.md) | Aprobación de Sala de capacitaciones y Sala Digicampus | F-03 | `PENDING` | IMPLEMENTED |
| [005-checkin-attendance](005-checkin-attendance/spec.md) | Ingreso con QR o código, salida, inasistencias y justificaciones | F-04 | `PENDING` | IMPLEMENTED |
| [006-computers-maintenance](006-computers-maintenance/spec.md) | Computadores 1 a 40, códigos de barras, etiquetas y mantenimiento | F-07 | `PENDING` | IMPLEMENTED |
| [007-administration-catalog](007-administration-catalog/spec.md) | Administración: recursos, bloqueos, catálogo y formularios, políticas, usuarios y roles, configuración y auditoría | F-08 | `PENDING` | IMPLEMENTED |
| [008-reservation-analytics](008-reservation-analytics/spec.md) | Resumen de reservas, utilización y exportación | F-09 | `PENDING` | IMPLEMENTED |

### Módulo de experiencia del usuario

| Spec | Capacidad | Funcionalidad | Estado de la spec | Implementación |
|---|---|---|---|---|
| [009-survey-engine](009-survey-engine/spec.md) | Encuestas administrables, servicios evaluables, indicadores CSAT, NPS y CES, y clasificación de respuestas abiertas | F-10, F-12 | `PENDING` | IMPLEMENTED |
| [010-cases-pqrsf](010-cases-pqrsf/spec.md) | Casos con radicado, conversación continua, escalamiento y cola de correos | F-11 | `PENDING` | IMPLEMENTED |
| [011-action-plans](011-action-plans/spec.md) | Hallazgos y acciones de mejora | F-13 | `PENDING` | IMPLEMENTED |
| [012-experience-reports](012-experience-reports/spec.md) | Informes PDF, Excel y CSV con filtros de catálogos vigentes | F-14 | `PENDING` | IMPLEMENTED, VERIFIED (prototipo) |
| [013-reservation-experience-survey](013-reservation-experience-survey/spec.md) | Aviso de 10 minutos, encuesta de experiencia por reserva y su panel de resultados | F-16, F-19 | `PENDING` | IMPLEMENTED, VERIFIED (prototipo) |
| [014-general-survey](014-general-survey/spec.md) | Encuesta de satisfacción general en 10 secciones | F-17 | `PENDING` | IMPLEMENTED, VERIFIED (prototipo) |

### Transversales

| Spec | Capacidad | Funcionalidad | Estado de la spec | Implementación |
|---|---|---|---|---|
| [015-unified-profile](015-unified-profile/spec.md) | Perfil único sincronizado entre «Mis datos», encuestas y formulario de reserva | F-18 | `PENDING` | IMPLEMENTED, VERIFIED (prototipo) |
| [016-offline-package](016-offline-package/spec.md) | Paquete descargable con runtime local, esquemas y datos | F-25 | `PENDING` | IMPLEMENTED, VERIFIED (prototipo) |

### No implementadas

| Spec | Capacidad | Funcionalidad | Estado de la spec | Bloqueo |
|---|---|---|---|---|
| [017-welcome-page](017-welcome-page/spec.md) | Página de bienvenida completa. **Parcial:** el inicio actual ya cubre 6 de sus 18 requisitos, absorbidos por F-20 | F-21 | `PROPOSED` (PDR-024) | Aprobación del CRAI; Q-048 |
| [018-interactive-floorplan](018-interactive-floorplan/spec.md) | Plano interactivo por piso | F-22 | `BLOCKED` (PDR-025) | Q-002: planos reales |
| [019-events-inventory-recurring](019-events-inventory-recurring/spec.md) | Eventos con inscripciones, inventario de equipos y reservas recurrentes | F-23 | `PROPOSED` | Priorización del CRAI |
| [020-institutional-integrations](020-institutional-integrations/spec.md) | SSO UAO, PostgreSQL institucional y envío de correo | F-24 | `BLOCKED` | Q-007 (TI), ADR-006 |

### Deuda y preparación para producción

Estas specs no agregan funcionalidad: hacen posible evolucionar sin perder comportamiento. Corresponden a los pasos 1 y 2 de [../docs/engineering/migration-strategy.md](../docs/engineering/migration-strategy.md#transición-incremental-propuesta) y a las prioridades 3 y 4 de `CLAUDE.md`.

| Spec | Capacidad | Deuda o riesgo | Estado de la spec |
|---|---|---|---|
| [021-catalog-single-source](021-catalog-single-source/spec.md) | Única fuente de verdad de programas, facultades y dependencias | TD-001, ADR-009 | `BLOCKED` (Q-020) |
| [022-regression-suite](022-regression-suite/spec.md) | Suite de regresión versionada contra el prototipo | TD-011, R-05 | `PROPOSED` |
| [023-server-side-validation](023-server-side-validation/spec.md) | Validación y autorización de reservas en el servidor | SEC-01, SEC-02, TD-006, R-01 | `BLOCKED` (ADR-006) |

### Despliegue

| Spec | Capacidad | Funcionalidad | Estado de la spec | Implementación |
|---|---|---|---|---|
| [024-static-hosting](024-static-hosting/spec.md) | Prototipo servible como sitio estático y publicable en GitHub Pages, con control previo de datos personales | — (hace visible F-20 y el resto) | `PENDING` (ADR-013, Q-060) | IMPLEMENTED en [`../app/`](../app/README.md), `VERIFIED` (prototipo local): 25 de 25 |
| [025-defect-corrections](025-defect-corrections/spec.md) | Corrección de cuatro defectos confirmados que hacían afirmar a la plataforma cosas falsas | F-08, F-18, F-21 | `PENDING` (textos por aprobar) | IMPLEMENTED en [`../app/js/correcciones.js`](../app/js/correcciones.js), `VERIFIED` (prototipo local): 7 de 7 |

### Aplicación local (fusión con el Calendario CRAI)

| Spec | Capacidad | Funcionalidad | Estado de la spec | Implementación |
|---|---|---|---|---|
| [026-fusion-calendario](026-fusion-calendario/spec.md) | Reserva y Calendario CRAI en una aplicación local, con Asesorías, confirmación por correo redactada y navegación entre paneles | F-26, F-27 | `PENDING` (Q-061, Q-062) | IMPLEMENTED en `CRAI-App-Local/` (fuera del repositorio), `VERIFIED` (prototipo local) |
| [027-cuentas-sesiones-equipos](027-cuentas-sesiones-equipos/spec.md) | Cuentas y roles de demostración, sesiones de uso de computadores (simuladas) que ocupan y registran llegada en Reserva, monitoreo, reporte de fallos y adjuntos de 5 MB | F-29, F-30, F-31 | `PENDING` (Q-065, Q-066, Q-067) | IMPLEMENTED en `CRAI-App-Local/`, `VERIFIED` (prototipo local): 150 pruebas en 9 suites. Servicio de sesiones y agente **simulados** |
| [028-calendario-actividades](028-calendario-actividades/spec.md) | Calendario de actividades en Asesorías (semana, día, agenda, detalle e inscripción), dos áreas y fotos en administración | F-32 | `PENDING` (Q-068) | IMPLEMENTED en `CRAI-App-Local/`, `VERIFIED` (prototipo local): 41 pruebas nuevas, 198 en 10 suites |
| [029-calendario-crai](029-calendario-crai/spec.md) | Calendario CRAI tal como existe (as-is): servicios y páginas públicas, reuniones, solicitudes con asignación, capacitaciones, calendarios y agenda pública, CRM, encuestas, sondeos, tareas automáticas | F-28 | `PENDING` (Q-069, Q-070, Q-072) | IMPLEMENTED (aplicación entregada), verificación **parcial** |

### Plataforma institucional (propuesta)

| Spec | Capacidad | Funcionalidad | Estado de la spec | Implementación |
|---|---|---|---|---|
| [030-calendarios-crai-plataforma](030-calendarios-crai-plataforma/spec.md) | Calendarios CRAI para miles de usuarios: requisitos de consulta y administración, escalabilidad, rendimiento, usabilidad, accesibilidad, integridad y control de acceso; metas por validar; arquitectura y tecnologías propuestas (ADR-019, ADR-020) | F-33 | `PROPOSED`; `plan.md` bloqueado por Q-073, Q-078, Q-080 | No; pruebas **planificadas**, ninguna ejecutada |

La arquitectura común de 026–029 está en [../docs/architecture/integrated-prototype.md](../docs/architecture/integrated-prototype.md).

## Tamaño del conjunto

Al 2026-12-07: **23 specs**, 492 `FR`, 185 `NFR`, 537 `AC`, 511 `TC` y 500 `T`. Después se agregaron 024–029 (despliegue, correcciones y prototipo integrado); al 2026-12-12 son **30 specs** (la 030 es una propuesta sin implementar).

**117 criterios de aceptación están marcados `VERIFIED`**, y solo esos: son los que respalda un script concreto de `references/verification-evidence/`. Los demás dicen «No verificado», aunque el comportamiento exista y funcione. La razón está en [../docs/engineering/testing-strategy.md](../docs/engineering/testing-strategy.md): la mayoría de las funcionalidades se probaron en su momento sin conservar el script. Cerrar esa brecha es el objeto de la spec [022](022-regression-suite/spec.md).

Dos salvedades sobre la evidencia que sí existe: los scripts t9, t10 y t11 usan selectores de un módulo retirado y t12 se escribió contra la primera versión de la evaluación, así que no son reejecutables (TD-009, testing-strategy).

## Cobertura de las funcionalidades

Toda funcionalidad de [../docs/product/project-status.md](../docs/product/project-status.md) tiene una spec responsable:

| F | Spec responsable | F | Spec responsable |
|---|---|---|---|
| F-01 | 002 | F-14 | 012 |
| F-02 | 003 | F-15 | 001 (FR-017) |
| F-03 | 004 | F-16 | 013 |
| F-04 | 005 | F-17 | 014 |
| F-05 | 003 | F-18 | 015 |
| F-06 | 003 | F-19 | 013 |
| F-07 | 006 | F-20 | 001 |
| F-08 | 007 | F-21 | 017 |
| F-09 | 008 | F-22 | 018 |
| F-10 | 009 | F-23 | 019 |
| F-11 | 010 | F-24 | 020 |
| F-12 | 009 | F-25 | 016 |
| F-13 | 011 | F-26 | 026 |
| F-27 | 026, 027 | F-28 | 029 |
| F-29 | 027 | F-30 | 027 |
| F-31 | 027 | F-32 | 028 |
| F-33 | 030 | | |

## Archivos de una spec

Toda spec contiene los cinco archivos (`.claude/rules/sdd.md`):

| Archivo | Contenido |
|---|---|
| `spec.md` | Qué y por qué: problema, flujo AS-IS y TO-BE, `FR-xxx`, `NFR-xxx`, reglas `BR` citadas, fuera de alcance, supuestos y preguntas abiertas |
| `plan.md` | Cómo: componentes, estado, datos, riesgos y lo que falta para cerrar la spec |
| `tasks.md` | Tareas `T-xxx` trazadas a `FR` y `AC`, con estado DONE, TODO o BLOCKED |
| `acceptance-criteria.md` | `AC-xxx` en formato Dado / Cuando / Entonces, con su estado de verificación |
| `test-cases.md` | `TC-xxx` trazados a un `AC`, con entorno, datos ficticios y resultado esperado |

En las specs **implementadas** los casos de prueba usan los selectores reales del prototipo y citan la evidencia de `references/verification-evidence/`. En las specs **no implementadas** los casos describen el comportamiento a verificar y declaran `Selectores: por definir en la implementación`: inventar selectores de código que no existe está prohibido por la constitución, artículo 16.

## Reglas de numeración

- Los números de spec no se reutilizan ni se renumeran. Una spec retirada se marca `DEPRECATED` y se conserva.
- `FR`, `NFR`, `AC`, `TC` y `T` son **locales a cada spec**. Fuera de ella se citan con el prefijo del número: `003/FR-005`.
- Los identificadores globales (`F`, `BR`, `PDR`, `ADR`, `Q`, `TD`, `SEC`, `R`) se definen en su documento responsable y las specs solo los citan.
