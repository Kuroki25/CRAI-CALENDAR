# Spec 015 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una pregunta abierta o de otra spec.
>
> Las tareas `DONE` se reconstruyen del código de `perfil-encuesta.js` y del registro de progreso del 2026-12-04. Cada tarea traza a FR o NFR y, cuando aplica, a AC.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Incrustar los catálogos de perfil (`CAT`: 98 programas en 4 grupos, 6 facultades, 29 dependencias, 1 tipo de visitante y `camposPorTipo`) desde `datos/catalogos-encuesta.json` | FR-014, AC-018 | DONE (deuda: TD-001, ADR-009) |
| T-002 | Mapa tipo → campo tolerante a tildes y mayúsculas (`norm`, `CAMPO`, `campoDe`) y orden fijo de tipos (`ORDEN_TIPOS`, `tipos`) | FR-002, FR-018, AC-001 | DONE |
| T-003 | Combobox accesible con búsqueda (`comboHTML`, `combo`): ARIA, filtrado por palabras sin tildes, grupos, flechas, Enter, Esc, `blur` normalizador y `.bad` | FR-011, NFR-001, AC-003, AC-017, AC-022 | DONE |
| T-004 | Campo dinámico por tipo (`campoHTML`): combobox para programa y dependencia, `<select>` para facultad y tipo de visitante, `semestre` opcional | FR-003, FR-012, FR-015, AC-001, AC-005 | DONE |
| T-005 | «Mis datos» con el campo dinámico, ayudas por tipo (`AYUDA_TIPO`), errores en `#pfE`, firma `dataset.sig` y protección `dataset.sucio`; reemplazo de `renderPerfilForm` y envoltorio de `renderMis` | FR-004, FR-017, AC-001, AC-002, AC-006 | DONE |
| T-006 | Aviso «Dato anterior» y recuperación de valores históricos (`datoAnterior`, `previoMD`, `facCanon`, `facDe`) | FR-013, FR-016, AC-007 | DONE |
| T-007 | Bloque «Antes de comenzar» de la encuesta general con chips de tipo y guardado con `perfilVersion` (`introPerfil`, envoltorio de `xEncIntro`, `usaPerfil`) | FR-005, AC-014, AC-015 | DONE |
| T-008 | Campo dinámico en el formulario de reserva: `campoReserva`, `prIds`, `valorDin`, `sync`, envoltorio de `openDrawer`; mensaje por campo en el envoltorio de `validar` | FR-006, FR-007, AC-008, AC-009, AC-013 | DONE |
| T-009 | Dato estructurado en la reserva y perfil sin pérdidas: `datosDin`, `dinReserva`, envoltorios de `putItem` y `crearReserva` con `CLAVES_PERFIL` (corrección de U-04) | FR-008, FR-009, FR-010, AC-010, AC-011, AC-012 | DONE |
| T-010 | Borrado del dato del tipo anterior en los tres puntos de escritura de `perfiles/{uid}` | FR-010, AC-004 | DONE |
| T-011 | Publicar en plataforma estable, demo, prototipo unificado y paquete; evidencia t19, t20, t21, t26 y t27, y capturas del estado actual | FR-001…FR-013, NFR-002, AC-023 | DONE (2026-12-04) |
| T-012 | Obtener la aprobación del CRAI de esta spec y validar la lista de 98 programas con el catálogo institucional vigente | FR-014, AC-019 | BLOCKED (Q-020) |
| T-013 | Migrar los tres catálogos a colecciones administrables y retirar las copias del código; retirar la duplicación con `programas` (75) y `FACS` (4) | NFR-007, AC-019 | BLOCKED (Q-020; se ejecuta en `specs/021-catalog-single-source/`) |
| T-014 | Cargar la relación programa → facultad y derivar la facultad del estudiante | FR-015, AC-020 | BLOCKED (Q-004) |
| T-015 | Decidir qué se hace con los perfiles con datos personales reales de la base del entorno de artefactos antes de migrar | NFR-003, AC-024 | BLOCKED (Q-019, SEC-06) |
| T-016 | Decidir si el mapa tipo → campo debe ser administrable y qué pasa con un tipo de usuario nuevo sin campo asignado | FR-018, AC-021 | BLOCKED (PENDIENTE sin Q asignada) |
| T-017 | Automatizar TC-001…TC-013 como suite de regresión versionada, incluido el escenario 12 de `testing-strategy.md` | AC-001…AC-013 | TODO |
| T-018 | Pruebas unitarias de las funciones puras `campoDe`, `nivelDe`, `facCanon`, `datoAnterior` y `datosDin` | FR-002, FR-013, FR-015, FR-016 | TODO |
| T-019 | Auditoría de accesibilidad del combobox con axe-core y recorrido con teclado (flechas, Enter, Esc, foco) | NFR-001, AC-017, AC-022 | TODO |
| T-020 | Prever y documentar la validación del campo de perfil en el servidor en `docs/engineering/security.md` | NFR-008, AC-025 | TODO |
| T-021 | Corregir el id duplicado `pfE` (contenedor de errores de «Mis datos» frente al selector de encuesta del panel) y eliminar o completar `marca(n, q)`, que no resalta el texto buscado | NFR-001, FR-011 | TODO (hallazgos sin TD asignada; ver [plan.md](plan.md)) |
| T-022 | Reemplazar el color literal `#8A5A00` de `.pf-ant` por un token del sistema de diseño | NFR-005 | TODO |
