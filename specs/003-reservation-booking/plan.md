# Spec 003 · Plan técnico

> Describe **cómo está implementado** en el prototipo (`base.js`, con envoltorios de `unificado.js` y `perfil-encuesta.js`) y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

La capacidad vive en la base del prototipo (`base.js`): el formulario, la validación, la escritura y la cancelación. Los módulos posteriores la **extienden por envoltura**, sin modificar la base (ADR-005).

| Pieza | Decisión | Requisitos |
|---|---|---|
| Formulario | Panel lateral `#drawer` reutilizado para formulario y confirmación; `d.dataset.r` evita repintarlo cuando solo cambia el horario | FR-001, FR-002 |
| Horario | `syncTimes` arma los dos selectores con franjas de `BASE` (15 min) entre `ap(r)` y `ci(r)`; `updDrawerStatus` recalcula «Horario libre» con `rangeFree` en cada cambio de ocupación (`subOcup`) | FR-002 |
| Campos dinámicos | `camposDe(r)` concatena `grupos.campos` y `categorias.campos`; `campoHTML` los pinta con prefijo `x_`; sus valores van a `extra` | FR-003 |
| Validación | `validar(r, s, p, pers)` es una función **sin efectos**: devuelve un arreglo de mensajes. `crearReserva` le suma motivo, campos obligatorios y Ley 1581, y `showErr` los pinta juntos | FR-005, FR-006 |
| Concurrencia | `withLease(ref, fn)` con `acquire({holder:TAB, ttlMs:1200})`, hasta 10 intentos y espera de 150 a 1600 ms más desfase aleatorio; `opOcup` lee, aplica el mutador y escribe; `claim` lanza `Conflicto` si alguna franja tiene otro `rid` | FR-007, BR-006 |
| Escritura | `claim` primero, `putItem` después; `release` en el `catch` del `putItem`. Dos escrituras, sin transacción | FR-008, TD-005 |
| Código y estado | `CR-` + fecha de la reserva sin guiones + `rnd(5)` en mayúscula; estado según `requiereAprobacion` | FR-009, FR-010 |
| Registro | Un documento por usuario (`reservas/{uid}`) con un mapa `items[codigo]`; `patchItem` agrega siempre una entrada al `historial` | FR-011, FR-012 |
| Confirmación y QR | `confirmacion(it)` reemplaza el contenido del panel; `qr()` usa `window.QRCode` (`qrcodejs` 1.0.0) y, si no está, escribe el código como texto | FR-014, FR-015, NFR-008 |
| Mis reservas | `renderMis` divide activas (`ACTIVAS`) e histórico y calcula el límite de cancelación con `cfg().cancelacionMinAntes` | FR-017, FR-018 |
| Cancelación | `cancelar` pide `confirmDlg`, ejecuta `release` y luego `patchItem` con `estado:'cancelada'` | FR-018 |
| Salas en grupo | `personas` en la reserva; el panel `salasGrupales` (en `modulos.js`) compara declarados y `checkin.asistentes` | FR-019 |
| Extensiones | `unificado.js` envuelve `openDrawer`, `crearReserva`, `putItem`, `confirmacion` y `syncTimes`; `perfil-encuesta.js` envuelve `openDrawer`, `validar`, `putItem` y `crearReserva` | FR-013, BR-021 |

## Riesgos y deuda

- **SEC-02 / R-01 / TD-006:** la validación es solo de cliente; el usuario puede escribir su `reservas/{uid}` con cualquier estado. La cancelación «hasta 30 min antes» (BR-032, F-05) es un control **de interfaz**: nada lo impide del lado del servidor. Spec 023.
- **TD-005:** reserva y ocupación en dos escrituras. Mitigado al crear (`release` tras un `putItem` fallido), **no** al cancelar: `cancelar` libera primero las franjas y, si `patchItem` falla, la franja queda libre con la reserva aún `confirmada`.
- **R-05:** el orden de carga define qué envoltorio aplica; cargar `unificado.js` después de `perfil-encuesta.js` rompería BR-021 o BR-012.
- **A3 (spec.md):** `esGrupal` depende del nombre de la categoría.
- **A4 (spec.md):** sin verificación de colisión del código; `putItem` sobrescribiría el `items[codigo]` existente del mismo usuario.
- **TD-011:** no hay suite versionada; la evidencia de t9–t11 y t25–t28 es histórica y usa rutas de la sesión.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-012 en adelante.

1. Revisión y aprobación del CRAI, con respuesta a las cuatro preguntas sin `Q` asignada de `spec.md`.
2. Verificación de los AC sin evidencia (BR-013 a BR-018, cancelación, conflicto real con dos sesiones).
3. Pruebas unitarias de `validar` como función pura (está en la lista de niveles de prueba de `testing-strategy.md`).
4. Suite de regresión versionada con los escenarios 1, 2, 3, 5, 8, 9 y 10 (spec 022).
5. Validación en el servidor y creación transaccional (spec 023, paso 4 de `migration-strategy.md`).
6. Decisión sobre modificar o reprogramar una reserva.
