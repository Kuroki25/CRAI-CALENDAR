# Spec 005 · Plan técnico

> Describe **cómo está implementado** en el prototipo y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Todo vive en la base (`base.js`), sin módulo propio ni envoltura: la capacidad nació con la base del prototipo. El único aporte externo es `numDlg` y `esGrupal`, en `modulos.js`.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Entrada única | Pestaña `reservas` de `TABS` («Reservas y asistencia»), rol `ALL` = superadmin, admin y atención. Sin rol asignado, un editor actúa como personal de atención (`rol()`) | FR-001, NFR-002 |
| Validación del código | `validarCodigo` sobre `allItems()`, comparación exacta del código en mayúsculas. Pinta la ficha en `#chkOut` y enlaza las acciones con `bindAcciones` | FR-002, FR-004 |
| QR | `qr(el, texto)` con qrcodejs 1.0.0 por CDN con versión fija (ADR-007). El texto es el código de reserva; sin librería, `el.textContent = text` | FR-003, NFR-005 |
| Acciones por estado | `accionesReserva(x)` decide los botones según `x.estado` y `esEquipo(x)`; `bindAcciones(el)` los enlaza con `[data-ci]`, `[data-co]`, `[data-cx]`, `[data-js]`, `[data-nv]`. El mismo par se reutiliza en `bReservas` y en `detalleStaff` | FR-005, FR-007, FR-013…FR-015, FR-019 |
| Asistentes | `numDlg(title, text, max, def)` con `max = recurso.capacidad` y `def = x.personas`; el valor se guarda dentro de `checkin.asistentes` | FR-006 |
| Salida | `checkOut` libera con `release(recursoId, fecha, codigo, Math.ceil(nowMin()/BASE)*BASE)`: solo las franjas desde el límite de 15 minutos en curso, y solo si la reserva es de hoy | FR-008 |
| Tolerancia | Dato de `cfg/general`; lectura con `cfg().toleranciaMin || 15`; edición en `bPoliticas` → `openForm` con `select` de 10, 15 y 20, y `saveCfg` | FR-009, FR-020 |
| Inasistencias | `procesarInasistencias()` filtra, pide confirmación con `confirmDlg`, libera y aplica `patchItem` una reserva a la vez; los errores se registran en consola y no detienen el lote | FR-010, FR-011, FR-012 |
| Trazabilidad | `patchItem` agrega al `historial` de la reserva con `ROLN[rol()]`; `audit` escribe en `auditoria/{fecha}` si `S.edit` | FR-017 |
| Cumplimiento | `bUsuarios` recorre `allItems()` y cuenta por `uid` las reservas, las inasistencias y las canceladas | FR-018 |
| Persistencia | Todo pasa por `claude.use('db')` (ADR-003): `reservas/{uid}` para el estado y `ocupacion/{recursoId}__{fecha}` para las franjas, con *lease* en `opOcup` (BR-006) | NFR-001 |

## Lo que está preparado y no ejecutado

`despliegue/crai_reserva_schema.sql` ya contempla la capacidad: enum `estado_reserva` con `inasistencia` y `justificada`, columnas `checkin_en`, `checkin_por`, `checkout_en`, `checkout_por`, `obs_entrega`, `obs_devolucion`, `tolerancia_min` con `CHECK (tolerancia_min IN (10,15,20))`, tabla `reserva_historial` y la función `procesar_inasistencias()` con su `cron.schedule` **comentado**. No tiene columnas para `asistentes`, `novedades` ni `justificacion`.

## Riesgos y deuda

- **Q-010 bloquea FR-012.** Mientras el proceso sea manual, una franja vencida puede seguir ocupada todo el tiempo que pase hasta que alguien ejecute la acción. No hay métrica de ese retraso.
- **SEC-01, SEC-02, SEC-04:** las transiciones y la autorización por rol se deciden en el cliente. Un usuario puede escribir su propia reserva con cualquier estado y liberar franjas sin pasar por estas funciones.
- **R-05 (orden de carga):** `checkIn` llama a `numDlg`, definida en `modulos.js`, que se carga **después** de `base.js`. La llamada ocurre solo en respuesta a un clic, así que el orden actual funciona; invertirlo rompería FR-006 sin aviso.
- **TD-011:** no hay suite versionada y esta capacidad no tiene ningún script de evidencia.
- `checkOut` no comprueba que el estado sea `en_curso` antes de escribir `finalizada`: hoy está protegido solo porque `accionesReserva` no muestra el botón en otros estados.
- `procesarInasistencias` libera y marca en dos escrituras separadas, sin transacción: un fallo entre ambas deja la franja libre con la reserva aún `confirmada`.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-010 en adelante.

1. Decisión del CRAI sobre Q-010 y, si se aprueba, diseño del servicio que la ejecute.
2. Verificar los 20 criterios de [acceptance-criteria.md](acceptance-criteria.md): hoy ninguno tiene evidencia.
3. Automatizar el escenario de regresión 7 de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos).
4. Resolver las tres preguntas sin `Q` asignada de [spec.md](spec.md#preguntas-abiertas-de-esta-spec).
5. Validación en servidor de las transiciones de estado ([../023-server-side-validation/spec.md](../023-server-side-validation/spec.md)).
