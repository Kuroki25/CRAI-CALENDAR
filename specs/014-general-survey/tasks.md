# Spec 014 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una pregunta abierta o de una decisión del CRAI.
>
> Cada tarea traza a FR o NFR y, cuando aplica, a AC. Las tareas DONE se reconstruyen a partir del código y de la evidencia t14, t15 y t16 del 2026-12-04.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Transcribir la encuesta de S09 §2 como dato en `CRAI_EG_DEF`: 10 secciones, 18 preguntas numeradas, 7 matrices, 2 condicionales, `na`, `versionPreguntas` | FR-002, FR-025 · AC-001, AC-002 | DONE |
| T-002 | Conservar las 11 preguntas de la versión anterior con `activa: false` y `version: 'anterior'`, sin eliminar ni duplicar | FR-025 · AC-021 | DONE |
| T-003 | Activar el asistente solo con `asistente: true` envolviendo `xEncPreguntas`; `pasosDe` y la barra de progreso | FR-001, FR-003, FR-004 · AC-003, AC-004 | DONE |
| T-004 | Controles y bloques: `bloques`, `controlHTML`, `bloqueHTML`, matrices Likert, numeración, ayuda y aspecto a evaluar | FR-006, FR-007 · AC-006, AC-007 | DONE |
| T-005 | Escalas nuevas `LIK`, `FREC` y `VAL5`; envoltorio de `qOpts` y ampliación de `XQT` para el motor y sus resultados | FR-010, FR-011 · AC-008, AC-009 | DONE |
| T-006 | Lectura, visibilidad condicional y validación por sección con mensajes por bloque y por aspecto | FR-009, FR-012, FR-013 · AC-005, AC-010, AC-011 | DONE |
| T-007 | Navegación «Anterior», «Siguiente» y «Guardar y continuar después»; guardado de `respuestas`, `paso` y `actualizado`; normalización a `null` de lo no visible | FR-005, FR-014, FR-016, NFR-007 · AC-012, AC-013, AC-016 | DONE |
| T-008 | Reanudación: envoltorio de `xEncIntro`, aviso `.eg-resume` y `#egResume` | FR-015 · AC-014 | DONE |
| T-009 | Paso final, revisión completa antes de enviar y confirmación de envío con fecha y hora | FR-017, FR-018 · AC-015 | DONE |
| T-010 | Cinco vistas de resultados, «Oportunidades de mejora» y mapa de calor por tipo de usuario, montados en la pestaña `xperfiles` | FR-021, FR-022, FR-024 · AC-018, AC-019, AC-020 | DONE |
| T-011 | Exportación a CSV y Excel con una columna por pregunta y la hoja «Satisfacción por aspecto» | FR-023 · AC-022 | DONE |
| T-012 | Estilos `eg-` inyectados, matrices como tarjetas por debajo de 720 px y verificación en iPhone 13 | FR-008, NFR-002 · AC-017 | DONE (t16) |
| T-013 | Decidir la escala de las preguntas 10 a 13 y, si cambia, definir el corte de versión para no mezclar las respuestas ya recogidas | FR-010, FR-025 · AC-008 | BLOCKED (Q-008) |
| T-014 | Decidir y, si se aprueba, implementar el límite «1 vez al semestre»: periodo, validación en cliente y en servidor, y mensaje para quien ya respondió | FR-026 · AC-023 | BLOCKED (Q-013) |
| T-015 | Decidir y, si se aprueba, bloquear la edición de `enc-general` desde el editor de encuestas, o enseñarle secciones y matrices | FR-001, FR-002 · AC-024 | BLOCKED (Q-023) |
| T-016 | Decidir si la encuesta general debe pedir «Servicio que vas a evaluar» y ajustar `servicioIds` o el intro según la respuesta | FR-019, FR-026 | BLOCKED (sin Q asignada) |
| T-017 | Confirmar la obligatoriedad de P15 y P16 y la renovación de la vigencia (`fin: 2027-06-30`) | FR-002, FR-017 | BLOCKED (sin Q asignada) |
| T-018 | Automatizar TC-001…TC-024 en la suite de regresión versionada, sin rutas de la sesión | AC-001…AC-024 | TODO (spec 022) |
| T-019 | Pruebas unitarias de `pasosDe`, `bloques`, `validar`, `pctPos` y `prom` como funciones puras | FR-002, FR-007, FR-012, FR-022 · AC-002, AC-011, AC-019 | TODO |
| T-020 | Auditoría de accesibilidad con axe-core y recorrido con teclado del asistente y de las matrices | NFR-001 · AC-025 | TODO |
| T-021 | Anotar en `docs/engineering/security.md` la validación en servidor del avance: dueño del `rid`, obligatorias completas antes de `completa: true` y `perfilVersion` no editable | NFR-005, FR-014, FR-018 | TODO |
| T-022 | Completar `docs/architecture/data-model.md` con `paso` y `actualizado` en la forma de una respuesta | FR-014 | TODO |
| T-023 | Corregir el conteo del listado de encuestas de administración, que muestra 71 registros de pregunta en lugar de las 18 numeradas | FR-002 · AC-024 | TODO (depende de Q-023) |
| T-024 | Definir una métrica de abandono del instrumento y medirla con «Encuestas incompletas» y «Tasa de respuesta» | NFR-008 | TODO |
