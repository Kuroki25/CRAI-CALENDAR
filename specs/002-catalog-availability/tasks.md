# Spec 002 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una pregunta abierta o de una decisión.
>
> Cada tarea traza a FR o NFR y, cuando aplica, a AC. Las tareas DONE se reconstruyen a partir del código de `js/base.js` (lectura completa del 2026-12-07); su fecha exacta no consta porque la base es anterior al registro de progreso conservado.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Colecciones del catálogo y `cfg/general` suscritas en vivo, con `S.loaded` y repintado por `schedule()` | FR-001, FR-010, FR-021 · AC-001, AC-013 | DONE |
| T-002 | Acceso con borrado lógico (`C`, `act`), derivados (`recInfo`, `sorted`, `get`) y cascada de visibilidad en `filtrados` | FR-002…FR-005 · AC-002, AC-003 | DONE |
| T-003 | Parámetros generales en `cfg()` y su edición en «Políticas de reserva» | FR-009, FR-011 · AC-016, AC-018 | DONE |
| T-004 | Motor de disponibilidad: `ap`/`ci`/`dias`, `stBase`, `PRI`, `stCell`, `rangeFree`, `anyFree` | FR-012…FR-015, FR-017, FR-020 · AC-006…AC-009 | DONE |
| T-005 | Ocupación por recurso y fecha: `subOcup`, `opOcup`, `claim`, `release`, `restate` | FR-016 · AC-010, AC-011, AC-012 | DONE |
| T-006 | Grilla del día (`renderGrid`, `legend`, `.scroll`) con celdas accesibles, estados sin datos personales y mensajes de carga y vacío | FR-018, FR-019, FR-022, FR-025, NFR-001, NFR-002, NFR-004 · AC-005, AC-014, AC-015, AC-019 | DONE |
| T-007 | Ficha del recurso con los campos de S01 §8 y las características del catálogo | FR-006, FR-007 · AC-004 | DONE |
| T-008 | Automatizar TC-001 y TC-002 (escenario de regresión 14: categoría nueva visible sin cambiar código) | FR-001, FR-010 · AC-001, AC-002 | TODO |
| T-009 | Pruebas unitarias de `stBase`, `stCell` y `rangeFree` (TC-006, TC-007, TC-008) | FR-013, FR-014, FR-017 · AC-006…AC-009 | TODO |
| T-010 | Automatizar el resto de TC-003…TC-019 como parte de la suite versionada (spec 022) | AC-003…AC-019 | TODO |
| T-011 | Auditoría de accesibilidad de la grilla con axe-core y teclado (TC-019); corregir hallazgos | NFR-001 · AC-019 | TODO |
| T-012 | Medir el repintado de la grilla con 63 recursos en escritorio y en celular, y fijar la métrica | NFR-005 | TODO |
| T-013 | Prueba de actualización en vivo con dos sesiones sobre la versión publicada (TC-012) | FR-021 · AC-012 | TODO |
| T-014 | Modelar festivos y cierres del CRAI como dato del catálogo y aplicarlos en `stBase` | FR-024 · AC-021 | BLOCKED (Q-025) |
| T-015 | Decidir e implementar, si procede, las vistas de calendario por semana y por mes | FR-023 · AC-020 | BLOCKED (Q-027) |
| T-016 | Resolver el intervalo de la grilla pública: leer `cfg.intervaloMin` o retirar el parámetro y el selector `#intv` inalcanzable | FR-020 · AC-017 | BLOCKED (pregunta sin `Q` asignada) |
| T-017 | Confirmar si algún tipo de espacio necesita horario o días propios y cargarlos en el catálogo | FR-015 · AC-008 | BLOCKED (pregunta sin `Q` asignada) |
| T-018 | Decidir el destino del grupo `g-equipos`, las 8 categorías inactivas y `POR-01` | FR-003, FR-004 · AC-002 | BLOCKED (pregunta sin `Q` asignada) |
| T-019 | Prever la validación en el servidor de la escritura de `ocupacion` y de las reglas de franja | NFR-006 | BLOCKED (ADR-006; spec 023) |
| T-020 | Obtener la revisión y la aprobación del CRAI de esta spec, con las tres preguntas sin `Q` asignada ya registradas | FR-001…FR-026, NFR-001…NFR-008 · AC-001…AC-021 | BLOCKED (revisión del CRAI) |
