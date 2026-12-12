# Spec 003 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una decisión o de una pregunta abierta.
>
> Cada tarea traza a FR o NFR y, cuando aplica, a AC. Las tareas `DONE` se reconstruyen a partir del código de `base.js`, `unificado.js` y `perfil-encuesta.js`, y del registro de progreso del 2026-12-04.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Panel lateral `#drawer` con el formulario `#rform`, su pie y el botón `#rgo`; reapertura sin repintar (`dataset.r`) | FR-001, AC-001, AC-002 | DONE |
| T-002 | Selectores de horario en franjas de 15 min y estado del rango en `#tInfo` (`syncTimes`, `updDrawerStatus`) | FR-002, AC-003, AC-004 | DONE |
| T-003 | Campos adicionales por grupo y categoría (`camposDe`, `campoHTML`) y su guardado en `extra` | FR-003, AC-005 | DONE |
| T-004 | Campo de personas con etiqueta, mínimo y máximo según la capacidad | FR-004, AC-006 | DONE |
| T-005 | `validar()` con BR-010 a BR-018 y los mensajes literales; motivo, campos obligatorios y Ley 1581 en `crearReserva`; `showErr` | FR-005, FR-006, AC-007, AC-008, AC-009 | DONE |
| T-006 | `withLease` (ttlMs 1200), `opOcup`, `claim`, `release` y el error `Conflicto` con su mensaje | FR-007, AC-010, AC-011 | DONE |
| T-007 | Secuencia `claim` → `putItem` → `release` ante fallo; código `CR-AAMMDD-XXXXX`; estado inicial según `requiereAprobacion` | FR-008, FR-009, FR-010, AC-012, AC-013 | DONE |
| T-008 | Registro de la reserva en `reservas/{uid}` con sus campos e historial (`putItem`, `patchItem`) | FR-011, FR-012, AC-013, AC-015 | DONE |
| T-009 | Guardado del perfil con «Recordar mis datos» y enlace con el campo dinámico de la spec 015 | FR-013, AC-014 | DONE |
| T-010 | Confirmación con código, datos, QR (`qrcodejs` 1.0.0), tolerancia, instrucciones y estado real del correo | FR-014, FR-015, FR-016, AC-016, AC-017, AC-018 | DONE |
| T-011 | «Mis reservas» con activas e histórico, QR y cancelación con límite de 30 min (`renderMis`, `cancelar`) | FR-017, FR-018, AC-019, AC-020, AC-021 | DONE |
| T-012 | Personas declaradas en la reserva y comparación con los asistentes en `salasGrupales` | FR-019, AC-022 | DONE |
| T-013 | Aviso para accesos sin escritura y bloqueo del doble envío (`S.busy`) | FR-020, FR-021, AC-023, AC-024 | DONE |
| T-014 | Pruebas unitarias de `validar()` con un caso por mensaje de BR-010 a BR-020 | FR-006, AC-008 | TODO |
| T-015 | Automatizar TC-001 a TC-019 como suite versionada, sin rutas de la sesión (spec 022) | AC-001…AC-027 | TODO |
| T-016 | Prueba de concurrencia con dos contextos de navegador contra una base compartida (TC-010, TC-011) | FR-007, AC-010, AC-011 | TODO |
| T-017 | Prueba de la cancelación en sus dos caras: antes y después del límite de 30 min (TC-014, TC-015) | FR-018, AC-020, AC-021 | TODO |
| T-018 | Auditoría de accesibilidad del formulario y de la confirmación (axe-core y teclado) | NFR-006 | TODO |
| T-019 | Validación y creación transaccional en el servidor; control real del límite de cancelación | NFR-001, NFR-002, AC-025 | BLOCKED (spec 023, ADR-006) |
| T-020 | Decidir si existe «modificar reserva» y, si existe, especificarla | FR-017 | BLOCKED (pregunta 1 de `spec.md`) |
| T-021 | Resolver la contradicción del recorte de duración y el texto de capacidad para recursos de 1 persona | FR-006 | BLOCKED (preguntas 2 y 3 de `spec.md`) |
| T-022 | Definir si el código de reserva necesita consecutivo o verificación de colisión | FR-009 | BLOCKED (pregunta 4 de `spec.md`) |
| T-023 | Hacer explícito el atributo de «sala en grupo» en el catálogo en lugar de deducirlo del nombre (A3) | FR-019 | TODO |
