# Spec 021 · Tareas

> Estado:
> - `DONE`: hecho (en este paquete de contexto; **no** hay código).
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una decisión o de una pregunta abierta.
>
> Cada tarea traza a FR o NFR y, cuando aplica, a AC. No hay tareas huérfanas. Ninguna tarea de implementación se inicia mientras Q-020 esté abierta.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Inventario y diagnóstico de los catálogos duplicados: `CAT`, `FACS`, colección `programas`, los tres caminos de facultad y las dos listas visibles al usuario | FR-001, FR-005, FR-007 | DONE (TD-001, ADR-009 y el «Problema» de [spec.md](spec.md)) |
| T-002 | Verificar en los datos que los 75 programas tienen `facultad: ""` y que las grafías difieren de las 98 | FR-008, FR-017 | DONE (`datos/catalogo.json`) |
| T-003 | Línea base de comportamiento: conteos de opciones de `#xdPr`, `#xdF`, `#xdDep`, `#pfProg`, `#pfFac`, `#pfDep` y de los indicadores de `xRange`, con los scripts t19, t20, t22, t24, t26 y t27 adaptados | NFR-002, FR-015, AC-010 | TODO (depende del paso 1 de la estrategia de migración, TD-011) |
| T-004 | Informe de reconciliación 98 ↔ 75 normalizado con `xn`: solo en una lista, solo en la otra, y coincidencias con grafía distinta | FR-017, AC-012 | TODO (entregable para el CRAI; no requiere la decisión) |
| T-005 | Obtener de Registro académico la lista institucional de programas con su nivel | FR-017, Q-020 | BLOCKED (Q-020) |
| T-006 | Obtener la relación programa → facultad | FR-008, Q-004, AC-007 | BLOCKED (Q-004) |
| T-007 | Definir los identificadores de las colecciones de facultades y dependencias, su esquema y sus reglas de acceso; registrarlos en `data-model.md` y `security.md` | FR-002, NFR-004, NFR-005 | BLOCKED (decisión del equipo) |
| T-008 | Script de carga inicial idempotente desde `datos/catalogos-encuesta.json`, que solo agrega y queda en la auditoría | FR-016, NFR-002, AC-011 | BLOCKED (T-005, T-007) |
| T-009 | Ampliar el formulario de programa de administración: niveles de la lista vigente y facultad tomada del catálogo | FR-004, FR-009, AC-003 | BLOCKED (T-007) |
| T-010 | Retirar `FACS` y hacer que `XUF` y el formulario de programa ofrezcan las 6 facultades vigentes | FR-005, AC-004 | BLOCKED (T-007) |
| T-011 | Sustituir `CAT.programas`, `CAT.facultades` y `CAT.dependencias` por lecturas del catálogo en `perfil-encuesta.js`, conservando el combobox y sus grupos | FR-001, FR-014, NFR-007, AC-001, AC-002 | BLOCKED (T-008) |
| T-012 | Un solo resolutor de facultad que lea el campo del programa; dejar `facCanon` y `facMatch` solo para valores históricos | FR-007, AC-006 | BLOCKED (T-006) |
| T-013 | Retirar la adivinanza de facultad por palabras clave de `previoMD` según la decisión que se tome | FR-008, AC-007 | BLOCKED (pregunta sin Q asignada) |
| T-014 | Retirar el texto libre de `enhProg` y llevar `#xiP` y `#xiF` de `xEncIntro` al campo dinámico del perfil | FR-014, BR-012, AC-005 | BLOCKED (T-011) |
| T-015 | Verificar que los grupos «Otros registros (histórico)» y el aviso «Dato anterior…» siguen funcionando con el catálogo migrado | FR-012, FR-013, AC-008, AC-009 | BLOCKED (T-011) |
| T-016 | Corregir el grupo histórico de facultad de `selFacultades`, hoy inalcanzable | FR-012, AC-008 | BLOCKED (pregunta sin Q asignada; puede corresponder a la spec 012) |
| T-017 | Comparar indicadores e informes antes y después: diferencia 0 | FR-015, NFR-002, AC-010 | BLOCKED (T-003, T-011) |
| T-018 | Prueba de que un registro creado en el panel aparece en los formularios sin cambiar código (escenario 13 de S01 §23 y 14 de la regresión mínima) | FR-010, AC-003 | BLOCKED (T-009) |
| T-019 | Actualizar ADR-009 a decisión aprobada, cerrar TD-001 en su parte de perfil, actualizar `business-rules.md` («Catálogos de perfil»), `project-status.md`, Q-004, Q-020 y `progress.md` | NFR-001 | BLOCKED (cierre) |
| T-020 | Automatizar TC-001…TC-012 en la suite de regresión versionada | AC-001…AC-012 | BLOCKED (T-003) |
