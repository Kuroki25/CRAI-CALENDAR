# Spec 007 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una decisión o de un insumo externo.
>
> Cada tarea traza a FR o NFR y, cuando aplica, a AC. Las tareas `DONE` se reconstruyen a partir del código (`base.js`, líneas 491 a 770); no hay registro de progreso propio de F-08.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Ruta `#admin`, barra lateral agrupada, filtro de pestañas por `rol()` y mensajes para quien no es personal o no tiene pestañas | FR-001, FR-002, FR-003 · AC-001, AC-002 | DONE |
| T-002 | Formulario genérico `openForm` con `fieldHTML` y `readFields` (12 tipos de campo) y diálogo con errores | FR-004, FR-009, FR-012…FR-015 · AC-004 | DONE |
| T-003 | Registro `CRUD` de las seis colecciones administrables, con `formCRUD`, `crudTable` y validaciones (`check`) | FR-004, FR-006, FR-012 · AC-004, AC-005, AC-009 | DONE |
| T-004 | Estados del recurso (`activo`, `mantenimiento`, `fuera_servicio`) y su efecto en la disponibilidad | FR-005 · AC-006 | DONE |
| T-005 | Activar, desactivar y borrado lógico con protección de recursos con reservas activas | FR-008, NFR-004 · AC-007, AC-008 | DONE |
| T-006 | Campos adicionales por grupo y por categoría: edición como texto, parseo y uso en el formulario de reserva | FR-013 · AC-010, AC-011 | DONE |
| T-007 | Bloqueos (S01 §23 escenario 4): alta con repetición por días, `claim` por franjas, conflicto con reservas y retiro con `release` | FR-009, FR-010, FR-011 · AC-012…AC-014 | DONE |
| T-008 | Políticas: edición de `cfg/general` con validación de cierre y cupos por tipo de usuario | FR-014, FR-015 · AC-015, AC-016 | DONE |
| T-009 | Usuarios y roles: búsqueda, asignación y retiro en `roles/{uid}`; tabla de cumplimiento | FR-016, FR-017 · AC-017, AC-018 | DONE |
| T-010 | Configuración: logotipo, estado real del correo y de las integraciones, retiro de datos de demostración | FR-018, FR-019, FR-020, NFR-008 · AC-019…AC-021 | DONE |
| T-011 | Auditoría: `audit()` en todas las acciones administrativas y vista de los últimos 31 documentos con actividad | FR-021, FR-022 · AC-022, AC-023 | DONE |
| T-012 | Obtener la revisión y la aprobación del CRAI para esta spec | — | BLOCKED (revisión del CRAI) |
| T-013 | Automatizar TC-001…TC-023 como parte de la suite de regresión versionada, con los escenarios 4 y 14 primero | AC-001…AC-023 | TODO (spec 022) |
| T-014 | Pruebas unitarias de `textToCampos`, `camposToText` y `camposDe` (funciones puras) | FR-013 · AC-010 | TODO |
| T-015 | Decidir la retención y la inmutabilidad del registro de auditoría y qué acciones deben quedar registradas | NFR-002 · AC-023 | BLOCKED (decisión del CRAI) |
| T-016 | Decidir si `responsable` y `analista` ven alguna pestaña del módulo de reservas y ajustar `TABS` si corresponde | FR-002 · AC-003 | BLOCKED (decisión del CRAI) |
| T-017 | Identificador estable para los campos adicionales, independiente de la etiqueta | FR-013 · AC-011 | BLOCKED (decisión) |
| T-018 | Calendario de festivos y cierres, para no bloquear recurso por recurso | FR-015, FR-009 | BLOCKED (Q-025) |
| T-019 | Auditoría de accesibilidad del panel (axe-core y teclado) y prueba en celular | NFR-007, NFR-009 · AC-024 | TODO |
| T-020 | Autorización por rol en el servidor y auditoría inmutable al migrar | NFR-001, NFR-002 | BLOCKED (ADR-006, Q-007; spec 023) |
| T-021 | Administrar desde el panel los catálogos de perfil hoy en código | NFR-003 | BLOCKED (Q-020; spec 021) |
