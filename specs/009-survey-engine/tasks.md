# Spec 009 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una pregunta abierta.
>
> Las tareas `DONE` se reconstruyen a partir del código de `modulos.js` y de sus extensiones. Cada tarea traza a `FR` o `NFR` y, cuando aplica, a `AC`.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Modelo de encuesta en la colección `encuestas` y suscripciones de `xInit` (incluida la carga completa de respuestas solo con `S.edit`) | FR-001, FR-002, NFR-003; AC-001, AC-002 | DONE |
| T-002 | Ciclo de vida de la encuesta en administración: lista, publicar, cerrar, duplicar, eliminar lógicamente, enlace y QR | FR-003…FR-007; AC-003…AC-007 | DONE |
| T-003 | Editor de encuestas: datos generales, servicios, población, secciones, preguntas, orden, indicador, valores positivos, escala CES, condicional y validaciones de guardado | FR-013, FR-014, FR-018; AC-013, AC-016 | DONE |
| T-004 | Portal público: lista «Encuestas abiertas» con filtro de población, intro con servicio y autorización Ley 1581, y modo confidencial o identificado | FR-008, FR-009, FR-010, NFR-001; AC-008…AC-010 | DONE |
| T-005 | Render y lectura de los 12 tipos de pregunta (`XQT`, `qOpts`, `xQHTML`, `xReadAns`) y de las secciones (`xOrdered`) | FR-011, FR-017, NFR-007; AC-011, AC-012 | DONE |
| T-006 | Visibilidad condicional en cascada y validación de obligatorias visibles; guardado en dos fases (iniciada / completa) | FR-014, FR-015, FR-016; AC-014, AC-015 | DONE |
| T-007 | Motor de indicadores: `xRange`, `xInd`, `xGrupo`, `xKpis`, `XDEF` y la ficha «Indicadores y fórmulas»; filtros y comparación de periodos | FR-022, FR-023, FR-024, NFR-002, NFR-004; AC-019…AC-022, AC-028 | DONE |
| T-008 | Catálogo de servicios evaluables (`CRUD.servicios`, `CRUD.servCategorias`, `xbServicios`) y actualización local que desactiva lo retirado (`SERV_UPS`, `SERV_RET`, `migrarServicios`) | FR-020, FR-021; AC-017, AC-018 | DONE |
| T-009 | Clasificación sugerida por palabras clave y revisión humana: `xClasificar`, `xComentarios`, `xbComentarios`, `clasificacion/comentarios` | FR-026, FR-027; AC-023, AC-024 | DONE |
| T-010 | Vista «Resultados» por encuesta y pestañas con sus roles | FR-025, FR-028; AC-025, AC-026 | DONE |
| T-011 | Ampliación por extensión: tipos `frecuencia` y `valor5`, «No aplica / No sabe» y envoltorios de `qOpts`, `XQT`, `xEncIntro`, `xEncPreguntas` y `xRange` | FR-012, NFR-006; AC-011 | DONE |
| T-012 | Automatizar TC-001…TC-028 como suite de regresión versionada, sin rutas de la sesión | AC-001…AC-028 | TODO (TD-011) |
| T-013 | Pruebas unitarias de `xInd` sobre un conjunto fijo de respuestas (CSAT con positivos propios, NPS en los límites 6/7/8/9, CES con escalas 5 y 7, «No aplica») | FR-022, NFR-005; AC-019, AC-020 | TODO |
| T-014 | Pruebas unitarias de `xClasificar` (empate de temas, texto sin palabras clave, ajuste por calificación) | FR-026; AC-023 | TODO |
| T-015 | Comprobar en el navegador el defecto sospechado del campo «Valores positivos» del editor; si se confirma, corregirlo y registrarlo como deuda | FR-013; AC-016 | TODO |
| T-016 | Unificar la lectura del campo `indicador` entre `xInd` y `xComentarios` (hoy `=== undefined` frente a `??`) | FR-022, FR-026 | TODO |
| T-017 | Decidir si se bloquea la edición de `enc-general` desde el editor y, si procede, implementar el bloqueo | FR-018; Q-023 | BLOCKED |
| T-018 | Decidir si el editor debe permitir eliminar preguntas o solo desactivarlas, frente a PDR-014 | FR-019 | BLOCKED (pregunta abierta nueva) |
| T-019 | Decidir si una encuesta confidencial puede seguir mostrándose en el historial por usuario de administración | NFR-001 | BLOCKED (pregunta abierta nueva) |
| T-020 | Resolver Q-016 (clasificación con IA) y Q-012 (metas de indicadores) y actualizar FR-026 y FR-023 si cambian | FR-023, FR-026 | BLOCKED |
| T-021 | Auditoría de accesibilidad con axe-core y teclado del formulario de encuesta y del editor; corregir hallazgos | NFR-008; AC-027 | TODO |
| T-022 | Obtener la revisión y la aprobación formal del motor por el CRAI y registrarlas como PDR | FR-001…FR-028 | BLOCKED |
