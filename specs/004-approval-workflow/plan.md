# Spec 004 · Plan técnico

> Describe **cómo está implementada** la aprobación en el prototipo y qué falta para cerrar la spec. No define la implementación de producción (ADR-006 PENDING).

## Enfoque implementado

La aprobación vive **dentro de la base** (`base.js`), no en un módulo aparte: usa el mismo estado `S`, la misma ocupación y el mismo mecanismo de *lease* que la reserva directa. No hay colección nueva: el estado de la solicitud es el campo `estado` del ítem de `reservas/{uid}`, y la retención de la franja es el campo `estado` de cada franja en `ocupacion/{recursoId}__{fecha}`.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Disparador | Un solo campo de catálogo, `requiereAprobacion` por recurso, decide el estado inicial en `crearReserva`. No hay bifurcación de formulario ni de proceso | FR-001, FR-003 |
| Retención de la franja | `claim(rec, fecha, ini, fin, code, 'pendiente')`: las mismas franjas que una reserva confirmada, con `estado:'pendiente'` en el mapa de franjas. `stBase` lo traduce a `pend` y `PRI` lo ordena (BR-003) | FR-004 |
| Aviso previo | Etiquetas derivadas de `catInfo().aprob` en el menú, las tarjetas de piso y las filas de resultados; `#dmsg` y el rótulo del botón en el formulario | FR-002 |
| Confirmación | `confirmacion` ramifica por `it.estado==='pendiente'`: otro título, sin QR y con la nota de revisión | FR-005 |
| Bandeja del personal | Entrada `['solicitudes','Solicitudes pendientes',AD]` en `TABS` y cuerpo `bSolicitudes`, que filtra `allItems()` por `estado==='pendiente'`. El contador de `#snav` recalcula sobre la misma lista | FR-007, FR-008 |
| Aprobar | `restate(...,'reservado')` (cambia el estado de las franjas sin liberarlas) + `patchItem(estado:'confirmada')` + `audit` | FR-009, FR-014 |
| Rechazar | `confirmDlg(..., 'Motivo del rechazo (lo verá el usuario)')` + `release` + `patchItem(estado:'rechazada', motivoRechazo)` + `audit` | FR-010, FR-011, FR-014 |
| Historial | `patchItem` agrega una entrada `{t, accion, por}`; `por` es `'usuario'` si el uid coincide con el de la sesión y el nombre del rol (`ROLN`) si no | FR-009, FR-010 |
| Vista del usuario | `renderMis` pinta `ESTADOS[estado]` con `.st-*` y, si existe, `motivoRechazo`; el QR solo se dibuja en `confirmada` | FR-012 |
| Cancelación en pendiente | `ACTIVAS` incluye `pendiente`, así que la fila aparece en «Próximas y en curso» y `puede` habilita «Cancelar reserva» hasta 30 min antes | FR-013 |
| Correos | Ninguno: `aprobar` y `rechazar` no llaman a la cola. Solo `correoEstado()` explica al usuario que el envío no está activo | FR-016 |

## Riesgos y deuda

- **SEC-02 (alta):** el usuario puede escribir su propio `reservas/{uid}` con estado `confirmada` en un recurso con aprobación, sin pasar por `validar()`. La aprobación es hoy un control de interfaz.
- **SEC-04 (media):** el rol y la visibilidad de la pestaña se deciden en el cliente (`rol()`, `TABS`).
- **SEC-01 (alta):** con `ocupacion: write interact`, un usuario podría liberar la franja de una solicitud ajena.
- **R-05:** nada envuelve hoy `aprobar` ni `rechazar`; si un módulo futuro lo hace, debe declarar su lugar en el orden de carga (siempre después de `base.js`).
- **Atribución del historial:** en `prototipo-unificado` y en `demo`, `base.js` fuerza `S.uid=DEMO_UID` (`modulos.js`: `DEMO_UID='demo-estudiante'`), de modo que el personal y el solicitante comparten uid y `patchItem` anota `por:'usuario'` al aprobar. En `plataforma` se usa el uid real. Las pruebas de FR-009 y FR-010 deben tenerlo en cuenta.
- **Franjas pendientes huérfanas:** sin vencimiento ni recordatorio, una solicitud no atendida retiene la franja indefinidamente, incluso en fechas pasadas (`procesarInasistencias` solo recorre `confirmada`).
- **Reutilización de `motivoRechazo`** para cancelaciones del personal: un informe que lea ese campo no distingue rechazo de cancelación.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-008 en adelante.

1. Revisión y aprobación del recorrido por parte del CRAI (cabecera de [spec.md](spec.md)).
2. Decisión sobre plazo de respuesta, recordatorio y vencimiento de las solicitudes pendientes.
3. Decisión sobre la obligatoriedad del motivo de rechazo (FR-011).
4. Automatizar el escenario de regresión 6 de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos) y conservar la evidencia: hoy ningún AC la tiene.
5. Validación en el servidor de la transición de estados (NFR-003, SEC-02, SEC-04), anotada en [../../docs/engineering/security.md](../../docs/engineering/security.md).
6. Aviso al usuario y correos de solicitud recibida, aprobada y rechazada, cuando exista el servicio institucional (Q-007, FR-016).
7. Auditoría de accesibilidad del diálogo de rechazo (NFR-006).
