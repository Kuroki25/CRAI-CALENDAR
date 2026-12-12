# 030 · Calendarios CRAI: plataforma para uso institucional

| | |
|---|---|
| **Estado de la spec** | `PROPOSED`: requisitos de calidad y de experiencia confirmados por el equipo el 2026-12-12; arquitectura y tecnologías **propuestas, sin ratificar** (ADR-019, ADR-020) |
| **Implementación** | **No.** Esta spec no implementa código. La referencia funcional es el Calendario CRAI del prototipo integrado (spec 029) |
| **Verificación** | **No aplica todavía.** Todas las pruebas de esta spec están **planificadas**; ninguna se ha ejecutado |
| **Aprobación** | `PENDING`: requiere al equipo CRAI y a TI UAO (constitución, art. 17). Bloqueada en parte por Q-073, Q-074, Q-077 y Q-078 |
| **Fuente** | `CONV-2026-12-12` (contexto confirmado y propuesta técnica del equipo); 028; 029; PDR-002, PDR-028, PDR-031; ADR-006, ADR-008; 023 |
| **Funcionalidad** | F-33 de [../../docs/product/project-status.md](../../docs/product/project-status.md) |
| **Depende de** | ADR-006 (stack, PENDING), ADR-019 y ADR-020 (PROPOSED), Q-007 (TI), Q-073 (relación con otros proyectos) |

## Propósito

Calendarios CRAI será utilizado por **miles de usuarios** de la universidad. Debe facilitar la **consulta de actividades** y el **trabajo de quienes las administran**. Esta spec fija qué calidad debe tener la plataforma (crecimiento, rendimiento en alta demanda, usabilidad en computador y celular, accesibilidad, integridad de los datos, control de acceso y mantenibilidad) **antes** de elegir cómo construirla. Las funcionalidades del prototipo que no tienen un requisito confirmado para producción **no** se agregan aquí (Q-078).

## Cómo leer esta spec

| Clase | Qué significa aquí | Dónde está |
|---|---|---|
| **Requisito confirmado** | Lo pidió el equipo como contexto confirmado o ya está respaldado por una spec o una decisión vigente | FR y NFR-001…NFR-015 |
| **Meta propuesta** | Objetivo inicial **por validar**, no una garantía ni un resultado medido | NFR-016…NFR-020 |
| **Propuesta técnica** | Cómo se propone construirlo; no aprobado | [plan.md](plan.md), ADR-019, ADR-020 |
| **Supuesto** | Lo que se da por hecho mientras no se confirme | «Supuestos» |
| **Decisión pendiente** | Bloquea o condiciona decisiones concretas | «Decisiones pendientes», `Q-xxx` |

## Usuarios: totales, activos y concurrentes

Los tres conceptos se miden y se dimensionan por separado. **Miles de usuarios registrados no equivalen a miles de conexiones simultáneas.**

| Concepto | Definición | Valor |
|---|---|---|
| Usuarios totales (población potencial) | Personas que pueden usar la plataforma: comunidad universitaria con acceso al CRAI y personal que administra | `PENDING` (Q-074) |
| Usuarios activos | Personas que la usan al menos una vez en un periodo definido (día, semana, semestre) | `PENDING` (Q-074) |
| Usuarios concurrentes | Personas con una acción en curso en la misma ventana corta de tiempo; se distinguen la habitual y la máxima | `PENDING` (Q-074) |
| Picos institucionales | Periodos de alta demanda (por ejemplo, inicio de semestre o lanzamiento de una actividad con cupo) | `PENDING` (Q-074) |

## Requisitos funcionales confirmados

| ID | Requisito | Fuente |
|---|---|---|
| FR-001 | Encontrar actividades **por fecha** (día, semana y agenda) y por los **filtros relevantes** que estén autorizados para quien consulta. Los filtros vigentes en el prototipo son área, responsable y buscador (028/FR-007); la lista definitiva se confirma con el CRAI | CONV-2026-12-12; 028/FR-004, FR-007 |
| FR-002 | Consultar el **detalle** de una actividad y **reconocer cambios y cancelaciones** sin depender del color: el estado y la fecha del cambio se leen como texto | CONV-2026-12-12; 029/FR-005 |
| FR-003 | Disponer de una **vista de agenda adecuada para el celular** | CONV-2026-12-12; 028/FR-010 |
| FR-004 | **Crear y editar actividades** con un flujo claro para las personas que las administran | CONV-2026-12-12 |
| FR-005 | Las actividades tienen **fechas, estado y publicación**. En el prototipo los estados son `borrador`, `publicada` y `cancelada` (029/FR-005); solo lo publicado es visible para el público (BR-085). El conjunto definitivo se confirma con el CRAI | CONV-2026-12-12; 029/FR-005; BR-085 |
| FR-006 | **Control de acceso:** la consulta pública muestra solo lo publicado y sin datos personales de otras personas; crear, editar, publicar y cancelar exigen un rol autorizado, comprobado en el servidor | CONV-2026-12-12; BR-008; 023/FR-006 |
| FR-007 | **Integridad:** cada creación, cambio de estado y edición queda en un registro de auditoría con quién, cuándo y qué cambió | CONV-2026-12-12; 023/FR-010 |
| FR-008 | Las **validaciones** se muestran junto al campo, dicen qué pasó y cómo seguir; ante un error recuperable (red, conflicto, sesión vencida) **se conservan los datos ingresados** | CONV-2026-12-12; [ux-guidelines](../../docs/design/ux-guidelines.md) |
| FR-009 | Toda vista presenta estados de **carga**, **resultado vacío** y **error con acción de recuperación** (por ejemplo, «Reintentar») | CONV-2026-12-12; 028/FR-010 |
| FR-010 | **Modificaciones simultáneas:** si dos personas editan la misma actividad, la segunda en guardar recibe un aviso de conflicto con los cambios de la otra; no hay pérdida silenciosa de información | CONV-2026-12-12 |

## Requisitos no funcionales confirmados

| ID | Requisito | Fuente |
|---|---|---|
| NFR-001 | **Crecimiento:** la plataforma admite más usuarios, actividades e integraciones sin rediseñar la arquitectura | CONV-2026-12-12 |
| NFR-002 | **Consulta acotada:** el calendario pide al servidor solo el **rango visible** y los filtros seleccionados; nunca descarga todo el histórico | CONV-2026-12-12 |
| NFR-003 | Los **listados administrativos** se paginan cuando su tamaño lo requiera | CONV-2026-12-12 |
| NFR-004 | **Consultas e índices** se optimizan con evidencia (plan de ejecución o medición), no por suposición | CONV-2026-12-12 |
| NFR-005 | **Caché:** solo si las mediciones lo justifican, respetando permisos y necesidades de actualización, y con su invalidación definida antes de incorporarla | CONV-2026-12-12 |
| NFR-006 | **Transacciones y control de concurrencia** donde las reglas lo requieran (publicación, cancelación y, si se aprueban, cupos) | CONV-2026-12-12; 023/FR-004 |
| NFR-007 | Las tareas demoradas (exportaciones, importaciones, notificaciones), **si se incluyen**, se procesan en segundo plano | CONV-2026-12-12; ADR-008 |
| NFR-008 | Los adjuntos, **si existen**, se guardan fuera del disco local de las réplicas de la API | CONV-2026-12-12 |
| NFR-009 | **Observabilidad:** métricas, registros y seguimiento de errores desde la primera versión desplegada | CONV-2026-12-12 |
| NFR-010 | **Respaldos** definidos y **restauración comprobada** periódicamente | CONV-2026-12-12 |
| NFR-011 | **Despliegue y recuperación** planificados considerando la disponibilidad (objetivo en Q-077) | CONV-2026-12-12 |
| NFR-012 | **Accesibilidad** WCAG 2.1 AA: navegación por teclado, manejo del foco (al abrir y cerrar diálogos, al cambiar de vista), contraste ≥ 4,5:1, etiquetas accesibles y estados que no dependen solo del color | CONV-2026-12-12; constitución, art. 5 |
| NFR-013 | **Usabilidad** en computador (1366 × 900) y celular (390 px) sin desplazamiento horizontal | CONV-2026-12-12; `.claude/rules/testing.md` |
| NFR-014 | Conserva la **identidad visual** existente; esta spec no rediseña la aplicación (Q-069 decide el sistema visual común) | CONV-2026-12-12; constitución, art. 3 |
| NFR-015 | **Mantenibilidad:** evolución por SDD, módulos con contratos explícitos y pruebas automatizadas por nivel | CONV-2026-12-12; constitución, art. 1 |

## Metas iniciales por validar

Son **metas propuestas**, no garantías ni resultados medidos. Se confirman cuando se respondan Q-074…Q-077.

| ID | Meta | Condición para medirla |
|---|---|---|
| NFR-016 | **Primera vista útil** del calendario en **hasta 2,5 s** | Condiciones de prueba acordadas: dispositivo, red y definición de «primera vista útil» (Q-076) |
| NFR-017 | **Consultas habituales de API** con percentil 95 **inferior a 500 ms** | Lista de operaciones incluidas (Q-076) e infraestructura de referencia |
| NFR-018 | **Pruebas de carga escalonadas** de 100, 500 y 1.000 usuarios concurrentes, con pausas y acciones realistas | Escenarios de [testing-strategy.md](../../docs/engineering/testing-strategy.md#rendimiento-y-carga-planificado). **No representan una estimación confirmada del uso real** |
| NFR-019 | **Cambios simultáneos:** el 100 % de los conflictos se detecta; ninguna pérdida silenciosa | Prueba con dos sesiones editando la misma actividad |
| NFR-020 | **Recuperación:** restauración de un respaldo comprobada en un entorno de prueba | RPO y RTO por definir (Q-077) |

## Supuestos

- **A1.** Los escenarios de 100, 500 y 1.000 concurrentes son **escenarios de prueba**, no estimaciones de uso.
- **A2.** El Calendario CRAI del prototipo integrado (spec 029) es la **referencia funcional**, no la base de código: su código no se migra (decisión del equipo, 2026-12-12).
- **A3.** La identidad visual vigente se conserva hasta que Q-069 decida el sistema visual común.

## Decisiones pendientes

| Pregunta | Qué bloquea |
|---|---|
| Q-073 Relación con Reservas CRAI y Forms Hub | Autenticación, despliegue, datos e integraciones (ver ADR-019 «Conflictos») |
| Q-074 Población, activos, concurrencia y picos | Dimensionamiento y escenarios de carga reales |
| Q-075 Volumen de actividades e histórico; lecturas frente a escrituras | Índices, retención, caché |
| Q-076 Infraestructura y red de referencia; definición de «primera vista útil»; operaciones de la métrica de API | Medición de NFR-016 y NFR-017 |
| Q-077 Tasa de errores aceptable, disponibilidad, RPO y RTO | Despliegue, respaldos, NFR-020 |
| Q-078 Capacidades del prototipo que entran a producción | Módulos y modelo de datos |
| Q-079 Integraciones y notificaciones en el alcance | Módulos Integraciones y Notificaciones |
| Q-080 Ratificación de ADR-019 y ADR-020 | Todo el plan técnico |

## Fuera de alcance de esta spec

- **Reservas, inscripciones, cupos, listas de espera, recurrencias y aprobaciones.** Existen en el prototipo (029) o están propuestas (019), pero no tienen un requisito confirmado para esta plataforma. Se agregan solo con una respuesta a Q-078 y su propia spec o FR.
- La reserva de espacios, que es de Reserva (PDR-002).
- Implementar código: esta spec es documental.
