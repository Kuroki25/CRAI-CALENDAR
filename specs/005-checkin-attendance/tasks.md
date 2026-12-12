# Spec 005 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo. **No implica verificado ni aprobado.**
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una decisión o de un insumo externo.
>
> Las tareas `DONE` se reconstruyen a partir del código de `base.js` y `modulos.js`; no hay registro de progreso propio de esta capacidad.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Pestaña «Reservas y asistencia» en `TABS` con acceso de superadmin, admin y atención, y su encabezado de ayuda | FR-001, NFR-002 / AC-001 | DONE |
| T-002 | Formulario de validación (`#chkForm`, `#chkCode`, `#chkOut`) y `validarCodigo` con la ficha y sus tres avisos | FR-002, FR-004 / AC-002, AC-003, AC-005, AC-006 | DONE |
| T-003 | Generación del QR con el código de reserva (`qr`) en la confirmación y en «Mis reservas», con texto de respaldo sin la librería | FR-003, NFR-005 / AC-004 | DONE |
| T-004 | `accionesReserva` y `bindAcciones`: botones por estado y por clase de recurso, reutilizados en la lista y en el detalle del calendario | FR-005, FR-007, FR-013, FR-014, FR-015, FR-019 / AC-007, AC-010, AC-016, AC-017, AC-018, AC-022 | DONE |
| T-005 | `checkIn` con `numDlg` para el conteo de asistentes en recursos de capacidad mayor que 1 | FR-005, FR-006 / AC-007, AC-008, AC-009 | DONE |
| T-006 | `checkOut` con liberación del tiempo restante del día en curso desde la franja de 15 minutos actual | FR-008 / AC-011 | DONE |
| T-007 | Tolerancia como dato de configuración: lectura en `cfg()`, edición en `bPoliticas` con los tres valores y uso en todos los textos | FR-009, FR-020 / AC-012, AC-023 | DONE |
| T-008 | `procesarInasistencias` enlazada a «Procesar inasistencias vencidas», con confirmación, liberación, cambio de estado y mensajes de resultado y de lote vacío | FR-010, FR-011, FR-012 / AC-013, AC-014, AC-015 | DONE |
| T-009 | Trazabilidad: historial por reserva (`patchItem`), auditoría (`audit`) e historial de cumplimiento (`bUsuarios`) | FR-017, FR-018 / AC-020, AC-021 | DONE |
| T-010 | Buscador, filtros de fecha y estado, y columna «Registro» de la lista de reservas | FR-016 / AC-019 | DONE |
| T-011 | Obtener la decisión del CRAI sobre Q-010 (liberación automática o proceso manual) y registrar el PDR correspondiente | FR-012 / AC-015 | BLOCKED (Q-010) |
| T-012 | Si se aprueba la automatización: especificar el servicio que la ejecute, su periodicidad y su auditoría; hoy no hay backend | FR-012 / AC-015 | BLOCKED (Q-010, ADR-006) |
| T-013 | Automatizar TC-001…TC-024 como pruebas de regresión versionadas, sin rutas de sesión | AC-001…AC-024 | TODO |
| T-014 | Incorporar TC-002, TC-007, TC-011 y TC-013 al escenario de regresión 7 de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos) | AC-002, AC-007, AC-011, AC-013 | TODO |
| T-015 | Pruebas unitarias del filtro de vencidas y del cálculo de la franja de liberación (`Math.ceil(nowMin()/BASE)*BASE`) con el reloj fijado | FR-008, FR-010 / AC-011, AC-013 | TODO |
| T-016 | Guardar en servidor la validación de las transiciones de estado y la autorización por rol | NFR-001, NFR-002 / AC-001 | BLOCKED ([../023-server-side-validation/spec.md](../023-server-side-validation/spec.md), ADR-006) |
| T-017 | Hacer inmutable la auditoría de estas acciones en producción | NFR-006 / AC-020 | BLOCKED (ADR-006) |
| T-018 | Decidir si el campo de validación debe resolver también el código de barras de un computador, o corregir su etiqueta | FR-002 / AC-002 | BLOCKED (pregunta sin `Q` asignada) |
| T-019 | Decidir si el motivo es obligatorio al justificar y al cancelar como personal; ajustar `confirmDlg` si lo es | FR-013, FR-014 / AC-016, AC-017 | BLOCKED (pregunta sin `Q` asignada) |
| T-020 | Agregar la comprobación de estado `en_curso` en `checkOut` y unir la liberación con el cambio de estado en `procesarInasistencias` | FR-008, FR-010 / AC-011, AC-013 | TODO (requiere tocar la base: plan aparte) |
| T-021 | Corregir en [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) la forma de la reserva: `asistentes` vive dentro de `checkin`, y faltan `novedades` y `justificacion` | FR-006, FR-013, FR-015 | TODO (fuera de esta carpeta: lo ejecuta quien mantiene `docs/`) |
| T-022 | Auditoría de accesibilidad de los diálogos de esta capacidad (`numDlg`, `confirmDlg`): foco devuelto, etiqueta y error asociado al campo | NFR-007 / AC-024 | TODO |
