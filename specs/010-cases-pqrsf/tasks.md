# Spec 010 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una pregunta abierta o de una decisión.
>
> Las tareas `DONE` se reconstruyen a partir del código de `modulos.js`. Cada tarea traza a FR o NFR y, cuando aplica, a AC.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Rutas y pantallas públicas de experiencia (`xRoute`, `xShell`, `xRefresh`, `xIsRoute`) y enlaces en la barra | FR-001, FR-018 · AC-001, AC-016 | DONE |
| T-002 | Formulario único de solicitud `xCasoForm` con todos los campos de S02 §7 y el selector de servicio por categoría | FR-002, FR-005 · AC-002, AC-003 | DONE (AC-002 y AC-003 verificados: t5, t6, t7) |
| T-003 | Tipos de caso `CASO_TIPOS` (seis) y el valor `mantenimiento` que agrega el módulo de equipos | FR-003 · AC-004 | DONE |
| T-004 | Opción de no identificarse: conmutación de los campos `.xid`, aviso `#xanon` y guardado sin datos personales | FR-004, FR-011, NFR-001 · AC-005 | DONE |
| T-005 | Validaciones del formulario con sus mensajes y bloque de error accesible | FR-006, NFR-005 · AC-006, AC-029 | DONE |
| T-006 | Adjuntos con tipo y tamaño controlados (`xAdjuntar`, `XFILE_OK`) | FR-007 · AC-007 | DONE |
| T-007 | Radicado consecutivo por año con *lease* (`xRadicado` sobre `contadores/casos-AAAA`) | FR-008, NFR-003 · AC-008, AC-028 | DONE (solo en el cliente) |
| T-008 | Creación del caso, estado inicial y primera entrada de línea de tiempo (`xCrearCaso`, `xUpsert`) | FR-009 · AC-008 | DONE |
| T-009 | Acuse en pantalla con el radicado y el aviso de cola de correos | FR-010 · AC-009 | DONE |
| T-010 | Escritura única de cambios (`xCasoUpd`) con línea de tiempo y parte interna en `casosInternos` | FR-012, FR-014, FR-021 · AC-010, AC-012, AC-019 | DONE |
| T-011 | Seguimiento del usuario: lista, detalle, conversación en el mismo caso, revisión y calificación de cierre | FR-013, FR-015, FR-016, FR-017 · AC-011, AC-013, AC-014, AC-015 | DONE |
| T-012 | Panel del personal: tabla, filtros, roles y detalle con las siete acciones (`xbCasos`, `xDetStaff`, `xBindStaff`) | FR-019, FR-020, FR-021 · AC-017, AC-018, AC-019 | DONE |
| T-013 | Escalamiento por niveles con motivo obligatorio y solo hacia arriba | FR-022 · AC-020 | DONE |
| T-014 | Tiempo objetivo y vencimiento (`xVence`, `xVencido`) sin valores predeterminados | FR-023 · AC-021 | DONE |
| T-015 | Alertas de vencimiento manuales, idempotentes por nivel (`#xal`) | FR-024 · AC-022 | DONE |
| T-016 | Cola de correos con todos los eventos y vista del estado del envío (`xMail`, `xbCorreo`) | FR-025, FR-026, FR-027, NFR-004 · AC-023, AC-024 | DONE |
| T-017 | Configuración administrable de buzón, URL pública, soporte y niveles (`#xcfE`) | FR-028, NFR-007 · AC-025 | DONE |
| T-018 | Caso nacido de una encuesta, con `origen` y descripción precargada | FR-029 · AC-026 | DONE |
| T-019 | Auditoría de las acciones del personal sobre el caso | FR-030 · AC-027 | DONE |
| T-020 | Obtener la decisión del CRAI sobre la nomenclatura y, si se aprueba «petición», agregar el tipo nuevo sin renombrar ni borrar los existentes | FR-003 · AC-004 · Q-015 | BLOCKED |
| T-021 | Obtener plazos y responsables por nivel; cargarlos en `cfg/experiencia.niveles` y verificar vencimientos y alertas | FR-023, FR-024 · AC-021, AC-022 · Q-011 | BLOCKED |
| T-022 | Mover la generación del radicado al servidor (`siguiente_radicado()`) y validar allí estados, autoría y visibilidad de notas internas | NFR-003, NFR-008 · AC-028 · SEC-03 | BLOCKED (ADR-006) |
| T-023 | Decidir el alcance del anonimato en producción (caso desvinculado de la cuenta o solo sin nombre ni correo) | FR-011, NFR-001 · AC-005 | BLOCKED (decisión) |
| T-024 | Decidir e implementar el acceso al caso por SSO o por enlace con token y vencimiento (`tokens_seguimiento`) | FR-018 · AC-016 | BLOCKED (decisión; Q-007) |
| T-025 | Automatizar TC-001 a TC-030 como suite de regresión versionada, sin rutas de la sesión | AC-001…AC-030 | TODO |
| T-026 | Auditoría de accesibilidad con axe-core y teclado sobre `#solicitud` y `#mis-solicitudes`; corregir hallazgos | NFR-005 · AC-029 | TODO |
| T-027 | Prueba en celular de 390 px de las tres pantallas de casos | NFR-006 · AC-030 | TODO |
| T-028 | Unificar el estado del envío de correo en un único lugar (`cfg/experiencia.correoEstado` o `cfg/general.correo.estado`) | FR-026 · AC-023 | TODO |
| T-029 | Alinear el esquema SQL preparado con el código respecto del tipo `mantenimiento` en `casos.tipo` | FR-003, NFR-008 · AC-004 | TODO |
