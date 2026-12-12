# Spec 019 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente, se puede empezar.
> - `BLOCKED`: depende de una decisión o de un insumo que no tenemos.
>
> **No hay ninguna tarea `DONE`: esta spec no está implementada.** Todas las tareas de construcción están `BLOCKED` por la **priorización de la fase 3 por el CRAI** (`../../docs/product/scope.md`, «si el CRAI la prioriza»). Las tareas `TODO` son de definición y no requieren código.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Obtener del CRAI la **priorización de la fase 3** y el orden entre eventos, inventario y recurrencia | FR-001, FR-007, FR-014 | BLOCKED (priorización del CRAI) |
| T-002 | Asignar `Q-xxx` a los 9 puntos PENDIENTE de [spec.md](spec.md#preguntas-abiertas-de-esta-spec) en `docs/handoff/open-questions.md` | FR-004, FR-012, FR-013, FR-016, FR-017, FR-018 | TODO (analista de producto) |
| T-003 | Redactar en `docs/product/business-rules.md` las reglas nuevas que falten (cupo, lista de espera, serie recurrente, préstamo de equipos) una vez respondidas las preguntas; **no antes** | FR-004, FR-013, FR-016, FR-018; AC-004, AC-009 | BLOCKED (T-002) |
| T-004 | Levantar con el CRAI el **inventario real** de equipos prestables: qué equipos, cuántos, códigos, duraciones y responsables | FR-012; AC-007, AC-011 | BLOCKED (insumo del CRAI) |
| T-005 | Decidir cómo cuenta una serie recurrente frente a BR-017 y BR-014 y dejarlo escrito como regla | FR-016, FR-017; AC-012 | BLOCKED (decisión del CRAI) |
| T-006 | Decidir el modelo de **varios recursos por reserva** (lista de recursos frente a reservas ligadas) y actualizar `docs/architecture/data-model.md` y las reglas de acceso | FR-006, FR-011, NFR-007; AC-006, AC-010 | BLOCKED (T-001, ADR-006) |
| T-007 | Anotar en `docs/engineering/security.md` la validación en servidor de cupos, listas de espera y series, y pedir la revisión `security-reviewer` del modelo de listas de inscritos | NFR-001, NFR-002; AC-015 | BLOCKED (T-006) |
| T-008 | Reactivar `g-equipos`, `c-portatil`, `c-tv`, `c-consola` y `c-audifonos` desde Administración y cargar el inventario real; sustituir `r-por-01` (`demo: true`); quitar la exclusión de `scope.md` | FR-012, NFR-003; AC-011 | BLOCKED (T-004) |
| T-009 | Ampliar los estados del equipo (disponible, reservado, prestado, en mantenimiento, fuera de servicio) como catálogo administrable, conservando BR-007 y BR-041 | FR-009; AC-008 | BLOCKED (T-008) |
| T-010 | Extender `checkIn` y `checkOut` (que ya distinguen `esEquipo`) con estado estructurado del equipo, responsable del daño e historial de utilización | FR-010, FR-013; AC-009 | BLOCKED (T-003) |
| T-011 | Implementar actividad → sesiones → inscripciones, con formulario de inscripción sobre el perfil único (BR-059) | FR-001, FR-002, FR-003; AC-001, AC-002, AC-003 | BLOCKED (T-001) |
| T-012 | Implementar cupo por sesión y lista de espera con control de concurrencia equivalente al *lease* de BR-006 | FR-004, NFR-004; AC-004, AC-016 | BLOCKED (T-003, ADR-006) |
| T-013 | Agregar a la cola de correos los eventos «confirmación de inscripción» y «lista de espera con cupo disponible», sin simular el envío | FR-005, NFR-006; AC-005 | BLOCKED (T-011) |
| T-014 | Implementar la reserva recurrente: serie, ocurrencias, verificación previa de todas las fechas y escritura por fecha | FR-014, FR-015; AC-012, AC-013 | BLOCKED (T-005, T-006) |
| T-015 | Implementar la cancelación diferenciada de serie y de ocurrencia, con borrado lógico del histórico | FR-018; AC-014 | BLOCKED (T-005) |
| T-016 | Definir los selectores y automatizar TC-001…TC-017 en la suite de regresión versionada (TD-011) | AC-001…AC-017 | BLOCKED (T-001) |
| T-017 | Auditoría de accesibilidad y prueba en 1366 × 900 y iPhone 13 de las pantallas nuevas | NFR-005; AC-017 | BLOCKED (T-011) |
| T-018 | Actualizar `docs/product/project-status.md` (F-23), `scope.md` y `docs/handoff/progress.md` cuando cambie el estado de esta spec | FR-012, NFR-007 | BLOCKED (T-001) |
