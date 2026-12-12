# Spec 023 · Tareas

> Estado:
> - `DONE`: hecho. Aquí solo lo son las piezas **escritas** en los esquemas preparados; ninguna está ejecutada ni probada.
> - `TODO`: pendiente y posible hoy.
> - `BLOCKED`: depende de ADR-006 o de una pregunta abierta.
>
> No hay implementación de servidor. Cada tarea traza a FR o NFR y a AC.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Restricción de no cruce `sin_cruces` (`EXCLUDE USING gist`), `sin_cruces_bloqueo` y trigger `verificar_cruce_bloqueo` en `crai_reserva_schema.sql` | FR-004, AC-006, AC-007 | DONE (escrito, **no ejecutado**) |
| T-002 | Vista `disponibilidad_publica` sin datos personales | FR-005, NFR-004, AC-008 | DONE (escrito, no ejecutado) |
| T-003 | Roles `responsable` y `analista` agregados al enum `rol_app` con `ALTER TYPE` en `crai_experiencia_schema.sql` | FR-006, AC-010 | DONE (escrito, no ejecutado) |
| T-004 | Consecutivo de radicado en el servidor: `contadores_radicado` y `siguiente_radicado()` | FR-008, AC-012 | DONE (escrito, no ejecutado) |
| T-005 | Controles de la evaluación por reserva: `UNIQUE reserva_codigo`, trigger `validar_evaluacion_reserva` y `REVOKE UPDATE, DELETE` | FR-011, AC-015 | DONE (escrito, no ejecutado) |
| T-006 | Aprobar ADR-006 con TI UAO (Q-007): stack, alojamiento y autenticación | FR-001…FR-013 | BLOCKED (ADR-006, Q-007) |
| T-007 | Suite de regresión versionada como línea base de equivalencia (spec [022](../022-regression-suite/spec.md)) | NFR-001, AC-003 | TODO (paso 1 de la migración) |
| T-008 | Escribir la función de creación de reserva que revalida BR-010…BR-021 e inserta en la misma transacción (hoy solo existe como comentario en `crai_reserva_schema.sql`) | FR-001, FR-004, FR-009, AC-001, AC-002, AC-003, AC-006, AC-013 | BLOCKED (ADR-006) |
| T-009 | Operaciones de servidor para modificar, cancelar y cambiar de estado, con el reloj del servidor | FR-002, FR-003, AC-004, AC-005 | BLOCKED (ADR-006) |
| T-010 | Retirar la escritura de `ocupacion` y de `contadores` desde el cliente; dejar la disponibilidad de solo lectura | FR-005, FR-008, AC-008, AC-012 | BLOCKED (ADR-006) |
| T-011 | Completar las reglas de acceso: políticas de escritura, RLS en `respuestas`, `casos`, `evaluaciones_reserva`, `cola_correos`, `auditoria` y `reserva_historial`, y permiso mínimo por rol | FR-006, FR-007, NFR-003, AC-009, AC-010, AC-011 | BLOCKED (ADR-006) |
| T-012 | Auditoría inmutable: agregar la columna de dirección IP, `REVOKE UPDATE/DELETE`, escritura solo desde el servidor y cobertura de las acciones del usuario final | FR-010, AC-014 | BLOCKED (decisión: preguntas 4 y 5 de la spec) |
| T-013 | Revalidación en el servidor de encuestas, casos y planes, con las listas cerradas del perfil | FR-015, AC-019 | BLOCKED (ADR-006) |
| T-014 | CSRF y sentencias parametrizadas verificadas, incluido el worker de correo | FR-012, FR-013, AC-016, AC-017 | BLOCKED (ADR-006) |
| T-015 | CSP, cabeceras de seguridad y SRI o empaquetado local de los cuatro scripts de CDN; revisar los avisos de SheetJS 0.18.5 | FR-014, AC-018 | TODO (no depende de ADR-006) |
| T-016 | Definir la métrica de latencia aceptable de la consulta de disponibilidad con la validación en el servidor | NFR-007 | TODO |
| T-017 | Mantener el registro acumulado: cada validación nueva del cliente agrega su FR aquí y su anotación en `docs/engineering/security.md` | FR-016, AC-020 | TODO (permanente) |
| T-018 | Revisión `security-reviewer` y evidencia reproducible de cada control antes de declarar algo verificado | NFR-006, AC-020 | BLOCKED (requiere T-008 a T-014) |
| T-019 | Decidir qué se hace con los datos personales de la versión publicada antes de migrar (SEC-06) | NFR-004 | BLOCKED (Q-019; spec [020](../020-institutional-integrations/spec.md)) |
