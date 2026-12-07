# Spec 020 · Tareas

> Estado:
> - `DONE`: escrito y entregado como insumo. **Escrito no es ejecutado ni verificado.**
> - `TODO`: pendiente, sin bloqueo externo.
> - `BLOCKED`: depende de un insumo externo (Q-007, Q-010, Q-011, Q-019, Q-020 o ADR-006).
>
> **Todas las tareas de ejecución están `BLOCKED`.** Cada tarea traza a FR o NFR y, cuando aplica, a AC.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Redactar `crai_reserva_schema.sql`: catálogo, reservas con `periodo`, restricción de exclusión, bloqueos, trigger de cruce, cola de correos, RLS y vista pública | FR-007, FR-008, FR-014; AC-004…AC-006 | DONE (escrito, no ejecutado) |
| T-002 | Redactar `crai_experiencia_schema.sql`: extensión de `perfiles` y de `rol_app`, directorio, encuestas en JSONB, casos, radicado, escalamiento, tokens, planes y vista agregada | FR-005, FR-009, FR-013; AC-003, AC-007 | DONE (escrito, no ejecutado) |
| T-003 | Redactar `crai_evaluaciones_reserva.sql`: unicidad por reserva, trigger de dueño, estado y fin, y revocación de UPDATE y DELETE | FR-010; AC-008, AC-009 | DONE (escrito, no ejecutado) |
| T-004 | Redactar el worker de notificaciones con `SKIP LOCKED`, reintentos y variables de entorno documentadas **sin valor** | FR-016, FR-017, NFR-001, NFR-004, NFR-006; AC-015, AC-016 | DONE (escrito, no ejecutado) |
| T-005 | Dejar el envío honesto en el prototipo: `xMail` solo encola y `xbCorreo` declara «SMTP no configurado» | FR-015, FR-019, NFR-005; AC-014, AC-017 | DONE (sin evidencia conservada) |
| T-006 | Documentar las brechas del esquema, el inventario de datos a migrar y los insumos de ADR-006 | FR-011, FR-012, FR-022 | DONE |
| T-007 | Obtener de TI UAO: servicio de correo (SMTP o Graph), protocolo del SSO, PostgreSQL y alojamiento | Q-007; FR-001…FR-022 | BLOCKED |
| T-008 | Aprobar el ADR de stack de producción con el equipo y TI | ADR-006 | BLOCKED |
| T-009 | Ejecutar los tres esquemas en un entorno de pruebas institucional y registrar el resultado con fecha y entorno | FR-007; AC-004 | BLOCKED |
| T-010 | Sustituir `auth.uid()` en `es_personal()` y en todas las políticas por la función de identidad de la autenticación elegida | FR-004; AC-002 | BLOCKED |
| T-011 | Verificar el enum `rol_app` y el orden de ejecución de los esquemas; documentar que `ALTER TYPE … ADD VALUE` no es reversible | FR-005; AC-003 | BLOCKED |
| T-012 | Cerrar las brechas del modelo: recomendaciones con versión, perfil dinámico, catálogos de perfil, avance de la encuesta por secciones, asistentes de salas y código de barras | FR-011; AC-010 | BLOCKED (Q-020 para los catálogos) |
| T-013 | Script de carga del catálogo conservando los ID actuales, con verificación de referencias de encuestas e informes | FR-012; AC-011 | BLOCKED |
| T-014 | Implementar el adaptador de identidad del SSO y retirar `user.id()` y el modo sin autenticación en producción | FR-001, FR-002, FR-003; AC-001 | BLOCKED |
| T-015 | Decidir si el seguimiento de casos por token con vencimiento se mantiene cuando exista SSO | FR-006 | BLOCKED (decisión del CRAI) |
| T-016 | Completar `plantillas_correo` con una plantilla aprobada por cada evento que la plataforma encola y revisar sus textos con el CRAI | FR-020; AC-018 | BLOCKED |
| T-017 | Desplegar el worker con secretos institucionales y hacer una prueba de entrega real a un buzón de pruebas, sin datos personales | FR-016, FR-018; AC-015, AC-016 | BLOCKED |
| T-018 | Pasar `correoEstado` a `activo` **solo** después de la prueba de entrega, y dejar la evidencia | FR-019; AC-017 | BLOCKED |
| T-019 | Registrar las tareas programadas (`procesar_inasistencias`, `generar_alertas_vencimiento`) una vez decididas la automatización y los plazos | FR-013; AC-012 | BLOCKED (Q-010, Q-011) |
| T-020 | Obtener la decisión del CRAI y de Jurídica sobre los datos de la versión publicada y escribir el plan de datos que resulte | FR-023; AC-021 | BLOCKED (Q-019) |
| T-021 | Definir con TI alojamiento, dominio, TLS, respaldos y operación; retirar el rótulo de prototipo solo al existir producción | FR-022; AC-020 | BLOCKED (Q-007) |
| T-022 | Implementar el registro de auditoría inmutable en el servidor | NFR-009; AC-024 | BLOCKED (ADR-006) |
| T-023 | Validación y autorización de negocio en el servidor (se especifica y ejecuta en la spec 023) | NFR-002; AC-022 | BLOCKED (ADR-006) |
| T-024 | Corregir en `docs/architecture/data-model.md` las brechas descritas con imprecisión (`secciones` y `dependencia` sí existen en el SQL; los roles se agregan con `ALTER TYPE`) | FR-011 | TODO (responsable de documentación) |
| T-025 | Pruebas de equivalencia funcional contra la línea base de regresión | NFR-007; AC-023 | TODO (depende de la spec 022) |
