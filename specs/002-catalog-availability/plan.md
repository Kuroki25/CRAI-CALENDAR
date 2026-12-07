# Spec 002 · Plan técnico

> Describe **cómo está implementado** el catálogo y el motor de disponibilidad en el prototipo (corte 2026-12-04) y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Todo vive en la **base** del prototipo (`js/base.js`): el catálogo es estado suscrito en vivo y la disponibilidad son tres funciones puras sobre ese estado. Los módulos (`unificado.js`, `modulos.js`) consumen esas funciones y no las reimplementan (NFR-008, ADR-005).

| Pieza | Decisión | Requisitos |
|---|---|---|
| Carga del catálogo | Un `onSnapshot` por colección (`colMap`) y uno para `cfg/general`, con `S.loaded` por colección y `schedule()` (un repintado por *frame*) | FR-001, FR-010, FR-021 |
| Lectura con borrado lógico | Dos funciones de acceso: `C(n)` (sin eliminados) y `act(n)` (sin inactivos). Ninguna vista lee `S.col` directamente | FR-003, FR-004 |
| Derivados del catálogo | `recInfo` (categoría, grupo y ubicación de un recurso), `sorted` (orden por `orden` y nombre), `get` por id | FR-002, FR-005 |
| Conjunto visible | `filtrados()` aplica la cascada de visibilidad y los filtros de `S.f`; el orden final es por piso y código | FR-004, FR-005, FR-026 |
| Parámetros generales | `cfg()` con valores de reserva por si `cfg/general` aún no llega; `saveCfg` para la edición | FR-009 |
| Estado de franja | `stBase(r, fecha, m)`: único punto de verdad. Resuelve mantenimiento, estado del recurso, horario (`ap`, `ci`, `dias`), ocupación suscrita, hora pasada y disponible | FR-013, FR-015 |
| Agregación por columna | `PRI` (orden de prioridad) + `stCell`, que recorre las franjas de 15 min de la columna y conserva la peor | FR-014, FR-020 |
| Rango libre | `rangeFree` (todas las franjas `ok`) y `anyFree` (alguna franja libre en el día) | FR-017, FR-026 |
| Ocupación | Un documento por recurso y fecha; `subOcup(fecha)` mantiene una sola suscripción activa y `opOcup` concentra las escrituras bajo *lease* (`claim`, `release`, `restate`) | FR-016 |
| Grilla | `renderGrid(target, staff)`: columnas desde la apertura mínima al cierre máximo, celdas como botones con `aria-label`, `legend()` con los siete estados, `.scroll` con desplazamiento interno y conservación de `scrollLeft` | FR-018, FR-019, FR-022, FR-025, NFR-001, NFR-002 |
| Ficha | `ficha(id)` sobre `<dialog id="dlg">`, con todos los campos de S01 §8 y el estado en texto | FR-006, FR-007 |
| Administración | `CRUD` declarativo (`recursos`, `ubicaciones`, `grupos`, `categorias`, `caracteristicas`, `tiposUsuario`) y `bCatalogo`; detalle en la spec 007 | FR-001, FR-010, FR-011 |

## Riesgos y deuda

- **SEC-01 / R-01 / TD-006:** la regla `ocupacion: write interact` deja que cualquier usuario autenticado escriba franjas. El motor confía en un dato que el cliente puede alterar (NFR-006; spec 023).
- **TD-004:** `horario()` de `unificado.js` sustituye temporalmente `filtrados` y `S.f` para reutilizar `renderGrid`. Cualquier cambio en la firma de `renderGrid` rompe el flujo unificado.
- **TD-005:** reserva y ocupación son dos escrituras no atómicas; una ocupación huérfana se vería en la grilla como franja ocupada sin reserva.
- **R-04:** se suscriben colecciones completas; con 63 recursos es aceptable, no lo será con un catálogo mayor.
- **R-05:** el orden de carga importa: `datos-catalogo` → `runtime-local` → `base` → `modulos` → `unificado` → … Los envoltorios de `renderGrid` y `ficha` dependen de ese orden.
- **TD-001:** la deuda de catálogos duplicados no afecta al catálogo de espacios (programas y facultades), pero sí convive con él; ver spec 021.
- **TD-011:** sin suite versionada, F-01 no puede pasar de «Reportada».
- **Configuración muerta:** `cfg.intervaloMin` no lo lee ningún módulo (FR-020); el valor por defecto del intervalo está en el código (`S.f.intervalo: 30`) y el flujo unificado lo fija en `BASE`.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-008 en adelante.

1. Respuesta a **Q-027** (vistas de semana y mes) y a **Q-025** (festivos y cierres); con Q-025 resuelta, modelar el calendario de cierres como dato del catálogo, no como bloqueos manuales.
2. Respuesta a las tres preguntas sin `Q` asignada de [spec.md](spec.md) (intervalo configurable, horarios propios por recurso, categorías inactivas).
3. Verificación de los AC sin evidencia, empezando por el escenario de regresión 14 (TC-001).
4. Pruebas unitarias de `stBase`, `stCell` y `rangeFree` (spec 022).
5. Métrica de rendimiento del repintado con 63 recursos (NFR-005).
6. Validación en el servidor de la escritura de `ocupacion` (NFR-006, spec 023).
7. Revisión y aprobación del CRAI de esta spec.
