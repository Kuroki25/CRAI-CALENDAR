# Spec 001 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://`, con Playwright (Chromium), CDN y fuentes bloqueadas, escritorio de 1366 × 900 e iPhone 13. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real y datos ficticios de la demo. Nunca datos personales reales.
>
> Selectores reales del prototipo:
> - inicio: `#ufTipo`, `#ufFecha`, `#ufIni`, `#ufFin`, `#ufPers`, `.u-go`;
> - selección y recomendaciones: `[data-exp]`, `[data-sel]`, `#uSbGo`, `#uSbRec`, `#uRec`, `#uRecA`, `#uRecGo`;
> - formulario: `#rgo`, `#rerr`, `#pTipo`, `#prDin`;
> - grilla: `#ugrid`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-002 | Abrir `#inicio`; elegir `c-sala-grupal` en `#ufTipo`; pulsar `.u-go` | La URL pasa a `#buscar`; hay una fila `.u-type` de Sala de estudio en grupo; los indicadores son visibles | t25, t28 |
| TC-002 | AC-001 | Pulsar `#qresB`; elegir «Cubículos individuales» | `#buscar` con el tipo `c-cubiculo`; fecha y horas sin cambio | t3 (parcial) |
| TC-003 | AC-003 | Abrir `#inicio` con el catálogo real | «Más filtros» plegado; existe la casilla de accesibilidad solo si algún recurso tiene `k-acc` | — |
| TC-004 | AC-004 | Fijar `#ufFecha` en un domingo; buscar | Aviso «El CRAI no presta servicio el domingo» con el botón «Buscar el …» | — |
| TC-005 | AC-005 | Tipo `c-zona-gamer`, 14:00–16:00; buscar | Tipo excluido con el motivo «se reserva por máximo 1 h 30 min»; `S.u.ini` y `S.u.fin` sin cambio | — |
| TC-006 | AC-006 | En resultados, «Modificar búsqueda», personas = 6, aplicar | Solo tipos con capacidad ≥ 6; sin volver a `#inicio` | — |
| TC-007 | AC-007 | Buscar «Todos»; leer los indicadores y la evaluación interna | `disp + occ + nop = tot` de `evaluar(qAct())`; la nota incluye la fecha y el horario | — |
| TC-008 | AC-008 | En resultados, pestaña «Salas» | Todas las filas visibles pertenecen a `g-salas`; la consulta no cambia | — |
| TC-009 | AC-009 | Buscar Computadores | La fila muestra «x de 40»; `.u-tiles` ausente hasta pulsar `[data-exp="c-puesto-pc"]` | t4, t8 |
| TC-010 | AC-010 | Desactivar «Mostrar solo espacios disponibles» con una reserva existente en el horario | El recurso ocupado aparece con el texto «Ocupado» y sin botón de selección | — |
| TC-011 | AC-011 | Unitaria: `estadoRango(r, f, 600, 660)` con la franja 1045 ocupada | Devuelve `'res'` | — |
| TC-012 | AC-012 | Ocupar todos los cubículos 10:00–11:00 (datos de prueba); buscar cubículos 10:00–11:00 | Alternativas: horas con N > 0 para 60 min, otros tipos con libres, siguiente día de servicio | — |
| TC-013 | AC-013 | Vista «Horario del día» hoy | La primera columna es la hora en punto actual o la apertura; columnas de 15 min; nota «las horas pasadas no se muestran»; en el iPhone 13, `scrollWidth ≤ innerWidth` | t2, t25, t28 |
| TC-014 | AC-014 | Consulta de 2 h; en la grilla, pulsar una franja de Zona Gamer | `#uGridMsg` con el aviso y un botón `[data-gfx]`; `S.u.sel` sin cambio hasta pulsarlo | — |
| TC-015 | AC-015 | Seleccionar un recurso; cambiar a «Horario del día» y volver | `S.u.sel`, `S.u.grupo` y la consulta iguales | — |
| TC-016 | AC-016 | Seleccionar un recurso; pulsar `#uSbGo` | `#uRec` abierto; `#uRecGo` deshabilitado; marcar `#uRecA` → habilitado; pulsar → `#rform` visible | t8, t25, t28 |
| TC-017 | AC-017 | Abrir el formulario por código (`openDrawer` sin aceptar); completar; pulsar `#rgo` | El número de reservas no cambia; `#uRec` abierto; mensaje en `#rerr` | t8 |
| TC-018 | AC-018 | Completar el flujo y confirmar | La reserva nueva tiene `recomendaciones.aceptadas = true` y `version = '2026-12'`; la confirmación lista «Recomendaciones: Aceptadas» | t8, t25, t28 |
| TC-019 | AC-019 | Con un perfil Estudiante guardado, completar el flujo hasta el formulario | Campos precargados; `#prDin` con el programa; encabezado «Paso 4 de 4» | t26, t27 |
| TC-020 | AC-020 | Dos contextos de navegador con la misma base (versión publicada o backend): A selecciona y B reserva ese recurso y horario | En A aparece el aviso «Ese horario acaba de ocuparse» y se quita la selección | — (no reproducible con `localStorage` aislado; usar la versión publicada) |
| TC-021 | AC-021 | Desde una fila, abrir la ficha de un recurso libre | Foto `.u-foto` o foto real; botón `#uFSel` | — |
| TC-022 | AC-022 | axe-core sobre `#buscar` en lista y en horario; recorrido con teclado por el modal | Sin violaciones serias de WCAG A/AA; foco devuelto | — |
| TC-023 | AC-023 | Cambiar la fecha y leer los resultados antes de que llegue la ocupación (red lenta simulada) | Estado de carga; ningún «Disponible» | — |
| TC-024 | AC-024 | Revisar las vistas de usuario con reservas de otros usuarios | No aparecen nombres, correos ni identificaciones | — |

## Regresión

TC-001, TC-009, TC-013, TC-016, TC-017, TC-018 y TC-019 forman parte de la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos).
