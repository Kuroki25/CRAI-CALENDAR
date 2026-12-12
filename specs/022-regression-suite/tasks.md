# Spec 022 · Tareas

> Estado:
> - `DONE`: entregado en este paquete.
> - `TODO`: pendiente, sin bloqueo.
> - `BLOCKED`: depende de una decisión del CRAI o de otra spec.
>
> Cada tarea traza a `FR`/`NFR` y a `AC`. Nada de esta spec está implementado: la única tarea `DONE` es el mapa de trazabilidad, que es documental.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Mapa de los 15 escenarios de regresión mínimos a los `NNN/TC-xxx` de las specs responsables, con su evidencia histórica y su reproducibilidad | FR-006 / AC-006 | DONE ([test-cases.md](test-cases.md)) |
| T-002 | Inventario de la evidencia caducada: `t9` (selectores de `recomendaciones.js`), `t10`, `t11` y el tramo de encuesta de `t12` | FR-014 / AC-015 | DONE ([test-cases.md](test-cases.md), «Evidencia que no se reaprovecha») |
| T-003 | Obtener la aprobación del CRAI para crear el proyecto de pruebas (prioridad 3 de `CLAUDE.md`) | FR-001 | BLOCKED |
| T-004 | `tests/package.json` con un comando único y dependencias de versión exacta; registrarlas en `docs/engineering/security.md` | FR-001, FR-004 / AC-001, AC-004 | TODO |
| T-005 | Fixture de copia de trabajo del prototipo, con comprobación de que `references/` queda intacto | FR-003 / AC-003 | TODO |
| T-006 | Configuración con los dos perfiles (escritorio 1366 × 900 e iPhone 13) y utilidad compartida de «sin desplazamiento horizontal» | FR-010 / AC-011 | TODO |
| T-007 | Interceptor de red: abortar `cdnjs`, `googleapis` y `gstatic`; servir qrcodejs 1.0.0, SheetJS 0.18.5, jsPDF 2.5.1 y AutoTable 3.8.2 desde copia local | FR-011 / AC-012 | TODO |
| T-008 | Sembrado de datos ficticios rotulados y limpieza de la base por contexto | FR-012 / AC-013 | TODO |
| T-009 | Inventario único de selectores por módulo | FR-015 / AC-016 | TODO |
| T-010 | Unitarias de las funciones globales: `stBase`, `stCell`, `rangeFree` (`base.js`), `validar` (`base.js`) y `xInd` (`modulos.js`), con caso positivo y negativo y mensajes exactos | FR-007, FR-009 / AC-007, AC-009, AC-010 | TODO |
| T-011 | Exponer `window.CRAI_UNIFICADO` y ampliar `window.CRAI_PERFIL_ENCUESTA` para alcanzar `estadoRango`, `motivoTipo`, `conjunto`, `alternativas` y `facCanon`; sus unitarias | FR-008 / AC-007, AC-008 | BLOCKED (toca módulos de la versión estable: requiere instrucción del CRAI) |
| T-012 | Automatizar el núcleo obligatorio: un archivo por escenario 1…11, 13, 14 y 15, cada uno declarando los `TC` que cubre | FR-006, FR-018 / AC-006, AC-019 | TODO |
| T-013 | Automatizar el escenario 12 (perfil único, BR-059) | FR-006 / AC-006 | BLOCKED (la spec 015 todavía no está redactada: no hay `TC` que citar) |
| T-014 | Nivel de accesibilidad con `@axe-core/playwright` y recorrido de teclado (`001/TC-022`, `002/TC-019`, `004/TC-015`, `010/TC-029`) | FR-005 / AC-005 | TODO |
| T-015 | Grupo `compartida/` con omisión motivada para concurrencia y reglas de acceso (`001/TC-020`, `002/TC-012`, `003/TC-010`, `003/TC-011`, `003/TC-021`, `004/TC-005`, `010/TC-028`) | FR-013 / AC-014 | TODO |
| T-016 | Prueba del orden de carga de `index.html` y de los envoltorios aplicados (R-05) | FR-016 / AC-017 | TODO |
| T-017 | Informe por caso con su `NNN/TC-xxx` y código de salida distinto de 0 si falla el núcleo | FR-018 / AC-019 | TODO |
| T-018 | Guardar la evidencia en `specs/NNN-*/evidence/` (script, fecha, entorno, resultado) y citarla en `docs/handoff/progress.md` | FR-019 / AC-020 | TODO |
| T-019 | Purga de selectores retirados en `tests/` y corrección de la tabla de cobertura de `docs/engineering/testing-strategy.md` para t9–t11 | FR-014 / AC-015 | TODO |
| T-020 | Reproducibilidad: reloj controlado en los casos que dependen de la hora y dos ejecuciones consecutivas con el mismo resultado | NFR-002, NFR-003 / AC-021 | TODO |
| T-021 | Revisión de privacidad del código de pruebas, los datos sembrados y las capturas de evidencia | NFR-004 / AC-022 | TODO |
| T-022 | Comprobar la portabilidad en Windows, macOS y Linux con Node 18+ | FR-002, NFR-001 / AC-002 | TODO |
| T-023 | Comprobar que la suite pasa sin servidor de aplicación ni base de datos, es decir sin ADR-006 | FR-017 / AC-018 | TODO |
| T-024 | Definir metas de cobertura y de tiempo de ejecución y el lugar de la ejecución continua | NFR-006, NFR-007, NFR-008 | BLOCKED (tres `PENDIENTE (sin Q asignada)` de [spec.md](spec.md)) |
| T-025 | Decidir cuáles de las ampliaciones propuestas por las specs 005, 006, 008, 009, 010, 011 y 012 pasan a ser obligatorias | FR-006 | BLOCKED (priorización del CRAI) |
