# Spec 001 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una pregunta abierta.
>
> Cada tarea traza a FR o NFR y a AC. Las tareas DONE se reconstruyen a partir del código y del registro de progreso del 2026-12-03 y 04.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Estado `S.u`, `defaults()`, derivados `conjunto`, `evaluar` y `estadoRango` | FR-005, FR-011, FR-015 | DONE |
| T-002 | Inicio unificado: hero, `formHTML`, «Más filtros», «Espacios por piso» | FR-002 | DONE |
| T-003 | Menú «Reservar espacio» por piso | FR-021, FR-001 | DONE |
| T-004 | `validarQ` y `motivoTipo` con correcciones explícitas | FR-003, FR-004 | DONE |
| T-005 | Resultados: resumen editable, indicadores con contexto, pestañas, filas por tipo, expansión, «Mostrar solo espacios disponibles» | FR-005…FR-010 | DONE |
| T-006 | Alternativas reales sin resultados | FR-012 | DONE |
| T-007 | «Horario del día» sobre `renderGrid` y `clicGrilla` | FR-013, FR-014 | DONE |
| T-008 | Barra «Tu selección», recomendaciones obligatorias, bloqueo en `crearReserva`, registro en `putItem` y `confirmacion` | FR-016, FR-017 | DONE (AC-016…AC-018 verificados) |
| T-009 | Paso al formulario existente con datos y perfil precargados; aviso de concurrencia | FR-018, FR-019 | DONE (AC-019 verificado) |
| T-010 | Publicar en demo, plataforma estable y paquete; snapshots en `references/` | — | DONE (2026-12-04) |
| T-011 | Obtener la aprobación formal del CRAI y el texto de S05 §11+; actualizar la spec con los FR que falten | Q-001 | BLOCKED |
| T-012 | Automatizar TC-001…TC-019 como suite de regresión versionada (sin rutas de la sesión) | AC-001…AC-019 | TODO |
| T-013 | Pruebas unitarias de `estadoRango`, `motivoTipo`, `conjunto` y `alternativas` (TC-011, TC-012) | FR-004, FR-011, FR-012 | TODO |
| T-014 | Auditoría de accesibilidad con axe-core y teclado (TC-022); corregir hallazgos | NFR-001, AC-022 | TODO |
| T-015 | Prueba de concurrencia con dos sesiones sobre la versión publicada (TC-020) | FR-019, AC-020 | TODO |
| T-016 | Decidir si la consulta persiste al recargar (URL o `sessionStorage`); implementar si se aprueba | FR-015 | BLOCKED (decisión) |
| T-017 | Definir una métrica de rendimiento (por ejemplo, tiempo de recálculo con 63 recursos en un celular de gama media) y medirla | NFR-008 | TODO |
| T-018 | Corregir `LEEME.md` del paquete: `recomendaciones.js` ya no existe en `plataforma/` ni en `demo/` | TD-009 | TODO |
| T-019 | Reemplazar la sustitución temporal de `filtrados` en `horario()` por un parámetro explícito de `renderGrid` | TD-004 | TODO (requiere tocar la base: plan aparte) |
