# Spec 008 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo. Reconstruido a partir del código de `base.js` y `modulos.js` (corte 2026-12-04); **DONE no significa verificado**.
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una decisión o de una pregunta abierta.
>
> Cada tarea traza a FR o NFR y, cuando aplica, a AC.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Pestañas `resumen` y `calendario` en `TABS` con sus roles (`AD`, `ALL`) y selección de la primera pestaña permitida | FR-001 / AC-001 | DONE |
| T-002 | Estado `S.dash` y barra de herramientas: desde, hasta, periodo rápido, piso, categoría, recurso, tipo de usuario, agrupar por; repintado en cada cambio | FR-002, FR-004, FR-005 / AC-002, AC-003, AC-005, AC-006 | DONE |
| T-003 | Conjuntos del periodo: `dashFiltrar()` (demanda), `recsFiltro()` (oferta) y `capMin()` (minutos habilitados día a día) | FR-002, FR-003, FR-007, NFR-002 / AC-002, AC-004 | DONE |
| T-004 | Diez indicadores de `bResumen`, incluida la utilización con `pct` y los indicadores «ahora» | FR-006, FR-007, FR-008 / AC-007…AC-010 | DONE |
| T-005 | Ocho gráficas con `hbars` y `vbars` (SVG propios, colores de los tokens) y la tasa de inasistencia en el texto | FR-009, FR-010, NFR-004 / AC-011…AC-013 | DONE |
| T-006 | Bloque «Salas grupales» (`salasGrupales`, `esGrupal`): ocho indicadores y dos gráficas | FR-011, FR-012, FR-013 / AC-014…AC-016 | DONE |
| T-007 | Estados vacíos: aviso del periodo sin reservas y «Sin datos en el periodo.» por gráfica | FR-014 / AC-017 | DONE |
| T-008 | `exportar(tipo)`: 19 columnas, CSV propio con BOM y comillas, Excel con SheetJS, entrega por `claude.use('downloads')`, casilla de datos personales, auditoría y mensajes de error | FR-015…FR-019, NFR-005, NFR-009 / AC-018…AC-021, AC-025 | DONE |
| T-009 | «Calendario de reservas»: `renderGrid` con `staff=true`, selector de fecha e intervalo, leyenda y `detalleStaff` | FR-020, NFR-003 / AC-022, AC-023 | DONE |
| T-010 | Automatizar AC-001…AC-026 como scripts reproducibles con datos ficticios y guardarlos en `specs/008-reservation-analytics/evidence/` | AC-001…AC-026 | TODO |
| T-011 | Pruebas unitarias de `pct`, `capMin`, `dashFiltrar`, `periodo` y las agregaciones de `salasGrupales`, como línea base del criterio de diferencia 0 | NFR-008 / AC-027 | TODO |
| T-012 | Decidir si la utilización debe limitarse a `fecha ≤ hoy` y, si se aprueba, ajustar `capMin` | FR-007 / AC-009 | BLOCKED (pregunta 2 de la spec) |
| T-013 | Decidir si «Disponibles ahora» y «Ocupados ahora» respetan los filtros o se rotulan como indicadores del CRAI completo | FR-008 / AC-010 | BLOCKED (pregunta 3 de la spec) |
| T-014 | Incluir el año en las etiquetas de día y semana para periodos que cruzan dos años | FR-005 / AC-006 | BLOCKED (pregunta 4 de la spec) |
| T-015 | Decidir el acceso del rol `analista` a «Resumen general» y alinear `TABS` con `product-context.md` | FR-001 / AC-001 | BLOCKED (pregunta 5 de la spec) |
| T-016 | Decidir «Total de usuarios» frente a «Usuarios únicos» del periodo | FR-006 / AC-007 | BLOCKED (pregunta 6 de la spec) |
| T-017 | Resolver Q-012 y, según la respuesta, agregar metas y semáforos o retirar las cifras de referencia de los textos de las gráficas | FR-021 / AC-024 | BLOCKED (Q-012) |
| T-018 | Reconocer las salas en grupo por un dato del catálogo en lugar del nombre de la categoría (`esGrupal`), para que la numeración real (Q-006) no rompa el bloque | FR-012 / AC-013 | TODO |
| T-019 | Poner una guarda sobre la llamada de `bResumen` a `salasGrupales` o mover el bloque a un módulo que envuelva `bResumen` (requiere tocar la base: plan aparte) | NFR-001, R-05 | TODO |
| T-020 | Avisar al usuario cuando el periodo supera los 400 días que recorre `capMin`, en lugar de subestimar la oferta en silencio | NFR-002 / AC-009 | TODO |
| T-021 | Auditoría de accesibilidad de las gráficas (axe-core y teclado) y decisión sobre una tabla alternativa a cada SVG | NFR-006 / AC-026 | TODO |
| T-022 | Prever la validación del lado servidor del acceso al resumen y de la exportación con datos personales, y anotarla en `docs/engineering/security.md` | NFR-003, SEC-04, SEC-06 / AC-020, AC-022 | TODO |
| T-023 | Agregar la exportación de reservas por periodo (escenario 12 de S01 §23) a los escenarios de regresión mínimos de `docs/engineering/testing-strategy.md` | FR-015, FR-016 / AC-018, AC-019 | TODO |
