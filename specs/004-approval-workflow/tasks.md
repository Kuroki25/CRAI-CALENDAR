# Spec 004 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una decisión del CRAI, de TI o de un ADR.
>
> Las tareas `DONE` se reconstruyen a partir del código de `base.js`; no hay registro de implementación por tarea para F-03. Cada tarea traza a FR o NFR y, cuando aplica, a AC.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Estado inicial según `requiereAprobacion` y retención de las franjas con `claim(..., 'pendiente')`; traducción a `pend` en `stBase` y `PRI` | FR-001, FR-003, FR-004 · AC-001, AC-002, AC-004 | DONE |
| T-002 | Etiquetas de aprobación previa en el menú, las tarjetas de piso, la fila de resultados, la ficha y el formulario («Enviar solicitud») | FR-002 · AC-003 | DONE |
| T-003 | Panel de confirmación «Solicitud recibida»: sin QR y con la nota de revisión | FR-005 · AC-006 | DONE |
| T-004 | Pestaña «Solicitudes pendientes» restringida a superadmin y admin, con contador en `#snav` | FR-007 · AC-008 | DONE |
| T-005 | Tabla de solicitudes con solicitante, personas, motivo y campos adicionales, ordenada por fecha y hora, con estado vacío | FR-008 · AC-009 | DONE |
| T-006 | «Aprobar»: `restate` a `reservado`, estado `confirmada`, historial, auditoría, aviso y bloqueo del botón | FR-009, FR-014, NFR-004, NFR-005 · AC-010, AC-020 | DONE |
| T-007 | «Rechazar»: diálogo con motivo, `release`, estado `rechazada` con `motivoRechazo`, historial, auditoría y aviso | FR-010, FR-011, FR-014, NFR-004 · AC-011, AC-012, AC-013 | DONE |
| T-008 | Vista del usuario en «Mis reservas»: insignia de estado, motivo del rechazo y QR solo en `confirmada` | FR-012, NFR-002 · AC-014, AC-019 | DONE |
| T-009 | Cancelación de una solicitud pendiente por el usuario (30 min antes) y por el personal, con liberación de la franja | FR-013 · AC-015 | DONE |
| T-010 | Detalle de la franja pendiente desde «Calendario de reservas», con las acciones disponibles para ese estado | FR-015 · AC-016 | DONE |
| T-011 | Nota del estado real del correo en la confirmación y en Configuración, sin simular envíos | FR-016 · AC-017 | DONE |
| T-012 | Automatizar el escenario de regresión 6 (TC-001…TC-011) y guardar la evidencia en `specs/004-approval-workflow/evidence/` | AC-001…AC-004, AC-006, AC-009…AC-015 | TODO |
| T-013 | Prueba de concurrencia con dos sesiones sobre una franja pendiente (TC-005) | FR-004 · AC-005 | TODO |
| T-014 | Definir plazo de respuesta, recordatorio al personal y vencimiento de las solicitudes pendientes; hoy la franja queda retenida indefinidamente | FR-004 · AC-004 | BLOCKED (decisión del CRAI; PENDIENTE sin Q asignada) |
| T-015 | Decidir si el motivo de rechazo es obligatorio y, si lo es, validarlo antes de rechazar | FR-011 · AC-013 | BLOCKED (decisión del CRAI; PENDIENTE sin Q asignada) |
| T-016 | Validar en el servidor la transición `pendiente → confirmada/rechazada` y el rol que la ejecuta (SEC-02, SEC-04) | NFR-003 · AC-010, AC-011 | BLOCKED (ADR-006) |
| T-017 | Auditoría de accesibilidad del diálogo de rechazo: nombre accesible, teclado y devolución del foco (TC-015) | NFR-006 · AC-021 | TODO |
| T-018 | Aviso al usuario y correos de solicitud recibida, aprobada y rechazada, cuando exista el servicio institucional | FR-016 · AC-017 | BLOCKED (Q-007) |
| T-019 | Prueba de privacidad: ninguna vista pública expone al solicitante de una franja pendiente (TC-014) | NFR-001 · AC-018 | TODO |
| T-020 | Revisión del recorrido del personal con el CRAI y registro de la aprobación formal en la cabecera de la spec | FR-007…FR-011 | BLOCKED (revisión del CRAI) |
| T-021 | Separar el motivo de rechazo del motivo de cancelación del personal (hoy comparten el campo `motivoRechazo`) | FR-010 · AC-011 | TODO |
