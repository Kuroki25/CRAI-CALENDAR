# Spec 006 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una pregunta abierta o de un insumo externo.
>
> Cada tarea traza a FR o NFR y, cuando aplica, a AC. Las tareas `DONE` se reconstruyen a partir del código (`modulos.js`, líneas 723–841) y del catálogo exportado; no de un registro de planificación previo.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Dar de alta los 40 computadores como recursos individuales con código interno `PC-NN` y las reglas del tipo | FR-001 · AC-001 | DONE |
| T-002 | Cargar los códigos de barras del inventario y marcar como provisionales los 8 equipos sin código | FR-002, FR-003 · AC-002, AC-003 | DONE |
| T-003 | Campo, columna y validación del código de barras en el registro del recurso (`okBarcode`, unicidad, limpieza de `codigoBarrasProvisional`) | FR-004, FR-005 · AC-004, AC-005, AC-006 | DONE |
| T-004 | Generador Code 128 subconjunto B propio (`C128`, `c128bars`) y render SVG accesible (`code128SVG`, `.bcwrap`) | FR-006, NFR-001, NFR-002 · AC-007 | DONE |
| T-005 | Código de barras y botón «Reportar falla técnica» en la ficha del equipo (envoltorio de `ficha`) | FR-007, FR-009 · AC-008, AC-011 | DONE |
| T-006 | Botón «Reportar falla del equipo» en Mis reservas para reservas confirmadas, en curso o finalizadas (envoltorio de `renderMis`) | FR-009 · AC-012 | DONE |
| T-007 | Etiquetas de código de barras en PDF con jsPDF, 24 por hoja carta, filtradas por categoría general, con auditoría | FR-008, NFR-002 · AC-009, AC-010 | DONE |
| T-008 | Sección de mantenimiento del formulario de solicitud: equipo por lista o por lectura del código, tipo de falla y causas por grupo | FR-010, FR-011 · AC-013, AC-014 | DONE |
| T-009 | Causas de hardware y software como datos de `cfg/experiencia` y su panel de edición en Catálogo y formularios | FR-012, NFR-006 · AC-014 | DONE |
| T-010 | Validaciones del reporte y creación del caso con `equipo`, `falla`, `causasHw` y `causasSw`; aviso adicional al correo de soporte | FR-013, FR-014, FR-015 · AC-015, AC-016, AC-017, AC-018 | DONE |
| T-011 | Lectura del código de barras por el personal: ficha operativa del equipo en «Reservas y asistencia» (envoltorio de `validarCodigo`) | FR-016, NFR-003 · AC-019, AC-020 | DONE |
| T-012 | Panel de mantenimiento del caso: retirar de reservas, habilitar tras reparación y diagnóstico técnico | FR-017, FR-019 · AC-021, AC-023, AC-024 | DONE |
| T-013 | Informe «11. Informe de mantenimiento de equipos» e indicador de causas de falla | FR-020 · AC-025 | DONE |
| T-014 | Reemplazar los 8 códigos provisionales por los códigos de inventario y volver a generar las etiquetas | FR-002 · AC-002 | BLOCKED (Q-005) |
| T-015 | Decidir qué se hace con `marca` y `modelo` («Por definir»): diligenciarlos, ocultarlos o retirarlos del modelo | FR-021 · AC-026 | BLOCKED (`PENDIENTE (sin Q asignada)`) |
| T-016 | Aclarar si un equipo retirado por falla debe quedar en `mantenimiento` o en `fuera_servicio` (S00 §7 frente al código) y alinear la documentación responsable | FR-018 · AC-022 | BLOCKED (`PENDIENTE (sin Q asignada)`) |
| T-017 | Definir el correo de soporte técnico (`correoSoporte`, hoy vacío) para los avisos de mantenimiento | FR-015 · AC-018 | BLOCKED (`PENDIENTE (sin Q asignada)`) |
| T-018 | Automatizar TC-001…TC-021 como suite de regresión versionada y guardar la evidencia en `specs/006-computers-maintenance/evidence/` | AC-001…AC-027 | TODO |
| T-019 | Pruebas unitarias de `c128bars` (dígito de control y ancho) y de `okBarcode` | FR-006, FR-005 · AC-007, AC-005 | TODO |
| T-020 | Prever en el servidor la validación del cambio de `recursos/{id}.estado` y de la escritura de `codigoBarras`, y anotarla en `docs/engineering/security.md` | NFR-004 · AC-021 | TODO |
| T-021 | Verificar la ficha y el reporte en iPhone 13 emulado y en escritorio de 1366 × 900 | NFR-005 · AC-027 | TODO |
| T-022 | Auditoría de accesibilidad del formulario de reporte y del símbolo (axe-core y teclado) | NFR-001 · AC-007 | TODO |
| T-023 | Revisión y aprobación del circuito de mantenimiento por el equipo CRAI | — (estado de la spec) | TODO |
