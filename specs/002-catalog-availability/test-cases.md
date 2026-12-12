# Spec 002 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://` y prototipo modular servido en `http://localhost:8765`, con Playwright (Chromium), CDN y fuentes bloqueadas, escritorio de 1366 × 900 e iPhone 13. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real (sin datos personales) y datos ficticios de la demo. Las pruebas que crean catálogo usan nombres rotulados como prueba (por ejemplo «Sala de prueba QA»). Nunca datos personales reales.
>
> Selectores y símbolos reales verificados por lectura de `js/base.js` (y `js/unificado.js` donde se indica):
> - grilla pública de la base: `#grid`, `#gt`, `.legend`, `.scroll`, `.grid`, `.grow`, `.ghead`, `.gres`, `.cells`, `.th`, `.c` con `c-ok`, `c-pend`, `c-res`, `c-blk`, `c-mnt`, `c-na`, `c-past`, `[data-r]`, `[data-m]`, `[data-rid]`, `[data-ficha]`;
> - filtros y grupos de la base: `#search`, `#grupos`, `#filtros`, `#fq`, `#ff`, `#fprev`, `#fnext`, `#fu`, `#fcap`, `#fc`, `#fcinfo`, `#fcapx`, `#fd`, `#fh`, `.fk`, `#fdisp`, `#flimp`, `#intv`;
> - administración: `#sgrid`, `#cF`, `#cI`, `[data-new]`, `[data-ed]`, `[data-tg]`, `[data-rm]`, `#newRec`, `#newBlq`, `#edPol`;
> - diálogos y avisos: `#dlg`, `#drawer`, `#tInfo`, `#banner`, `#toast`;
> - flujo unificado: `#ugrid` (`unificado.js`);
> - estado y funciones: `S.f`, `S.ocup`, `S.ocupFecha`, `S.col`, `C()`, `act()`, `get()`, `cfg()`, `stBase`, `stCell`, `rangeFree`, `filtrados`, `renderGrid`, `subOcup`.
>
> **Salvedad de entorno:** en el paquete actual el flujo unificado envuelve `renderGrid` y la grilla pública es `#ugrid`; `#grid` solo se alcanza en versiones sin `unificado.js` (por eso t9 y t11 lo usan) y en administración como `#sgrid`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Con rol superadministrador, en «Catálogo y formularios» crear la subcategoría «Tipo QA» y en «Espacios, puestos y equipos» un recurso activo de esa subcategoría; abrir la vista pública | El tipo y su recurso aparecen en el conjunto (`filtrados()` lo incluye) y en la grilla, sin editar archivos | — (escenario de regresión 14) |
| TC-002 | AC-002 | Desactivar la subcategoría creada en TC-001 con `[data-tg]`; recargar la vista pública; consultar las reservas registradas | El recurso desaparece del conjunto; las reservas previas siguen en «Reservas y asistencia» | — |
| TC-003 | AC-003 | Leer `filtrados().map(r => [get('ubicaciones', r.ubicacionId).piso, r.codigo])` | La lista está ordenada por piso y, dentro del piso, por código con orden numérico | — |
| TC-004 | AC-004 | Pulsar `[data-ficha]` de `SL-01` | `#dlg` abierto con ubicación y piso, capacidad 10, «07:00 a 21:00, Lun, Mar, Mié, Jue, Vie, Sáb», «Hasta 2 horas (mínimo 1 hora)», «Hasta 7 días», «Confirmación inmediata», «Disponible para reserva» y las características con nombre | — |
| TC-005 | AC-005 | Fijar `S.f.cat='c-sala-grupal'`, llamar `renderGrid()` y contar `#grid .c` y `#grid .c:not([disabled])`; repetir en `#ugrid` | Hay una `.grow` por recurso; todas las celdas son `<button>` con `aria-label`; las celdas sin estado `ok` están `disabled` | t9, t11 (`#grid`); t2 (`#ugrid`) |
| TC-006 | AC-006 | Seleccionar una celda libre y evaluar `rangeFree(r, fecha, sel.ini, sel.ini+60)`; repetir sobre un recurso con una franja ocupada dentro de esos 60 minutos | Devuelve `true` en el primer caso y `false` en el segundo; la selección solo se extiende en el primero | t9, t11 (solo el caso positivo) |
| TC-007 | AC-007 | Unitaria: con la franja `1045` ocupada, evaluar `stCell(r, fecha, 600, 60)` y `stBase(r, fecha, 600)` | `stCell` devuelve `res`; `stBase` devuelve `ok` (la granularidad real sigue en 15 min) | — |
| TC-008 | AC-008 | Fijar `S.f.fecha` en un domingo y llamar `renderGrid()`; en un día hábil, evaluar `stBase(r, fecha, 360)` | Todas las celdas son `.c-na` y están deshabilitadas; `stBase` devuelve `na` antes de la apertura | — |
| TC-009 | AC-009 | Editar un recurso y fijar su estado en «En mantenimiento»; abrir la grilla y su ficha | Todas sus celdas son `.c-mnt` y deshabilitadas; la ficha dice «En mantenimiento» | — (escenario de regresión 4) |
| TC-010 | AC-010 | Crear una reserva de 10:00 a 11:00 y leer `S.ocup[recursoId]` | Claves `1000`, `1015`, `1030`, `1045`, cada una con `{rid: 'CR-…', estado: 'reservado'}`; ninguna otra franja del día | — |
| TC-011 | AC-011 | Con la grilla en una fecha ocupada, cambiar `#ff` (o `#cF`) a otra fecha y leer `S.ocupFecha` y `S.ocup` | `S.ocupFecha` es la fecha nueva y `S.ocup` corresponde solo a ella | — |
| TC-012 | AC-012 | Dos contextos de navegador sobre la misma base (versión publicada): A mira la grilla y B reserva una franja de ese recurso | La celda pasa a ocupada en A sin recargar | — (no reproducible con `localStorage` aislado) |
| TC-013 | AC-013 | Abrir la grilla de hoy y esperar a cruzar una franja de 15 minutos | La columna pasa a `.c-past` en menos de 60 segundos | — |
| TC-014 | AC-014 | Con reservas de otro usuario en la fecha, extraer el `textContent`, el `title` y el `aria-label` de todas las celdas ocupadas | No contienen nombres, identificaciones ni correos | — |
| TC-015 | AC-015 | Vaciar el catálogo de recursos en una copia local y pintar la grilla; después, aplicar un filtro de capacidad imposible | Mensajes «Aún no hay recursos configurados» y «Ningún recurso cumple estos filtros» | — |
| TC-016 | AC-016 | En «Políticas de reserva», con `#edPol`, fijar el cierre en 20:00 y guardar; volver a la grilla | La última columna es 19:45 y `stBase(r, fecha, 1200)` devuelve `na` | — |
| TC-017 | AC-017 | En «Calendario de reservas», cambiar `#cI` a 60 | Las columnas pasan a una hora; una reserva de 15 min mantiene su columna con el estado de mayor prioridad | — |
| TC-018 | AC-018 | Crear un tipo de usuario «QA» y un campo adicional en el grupo `g-salas`; abrir el formulario de reserva de una sala | El tipo aparece en `#pTipo`; el campo adicional aparece con su etiqueta y su obligatoriedad | — |
| TC-019 | AC-019 | axe-core sobre la grilla; recorrer las celdas con teclado; leer la `.legend` | Sin violaciones serias de WCAG A/AA; siete estados con nombre en texto | — |
| TC-020 | AC-020 | Buscar en la interfaz una vista de calendario por semana o por mes | Hoy no existe: el caso queda bloqueado hasta la respuesta de Q-027 | — |
| TC-021 | AC-021 | Consultar una fecha festiva de Colombia | Hoy aparece como día hábil si cae de lunes a sábado: el caso queda bloqueado hasta la respuesta de Q-025 | — |

## Regresión

De los [escenarios mínimos](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos):

- **Escenario 14** («Nueva categoría creada en administración aparece sin cambiar código») → **TC-001** y TC-002. Estado: PENDING, sin automatizar.
- **Escenario 4** («Bloqueo por mantenimiento → no reservable») → **TC-009** en su parte de disponibilidad; la creación del bloqueo la cubre la spec 007.
- **Escenario 2** («Otro usuario intenta la misma franja → conflicto») → **TC-012** en su parte de lectura; la escritura con *lease* (BR-006) la cubre la spec 003.
- **Escenario 15** (celular sin desplazamiento horizontal) → ya verificado para la grilla en `001/TC-013` (t25, t28).

TC-005, TC-006 y TC-007 son las candidatas a pruebas unitarias de `stBase`, `stCell` y `rangeFree` (spec 022).
