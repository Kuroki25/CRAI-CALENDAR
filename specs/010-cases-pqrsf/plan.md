# Spec 010 · Plan técnico

> Describe **cómo está implementado** en el prototipo y qué falta para cerrar la spec. No define la implementación de producción (ADR-006).

## Enfoque implementado

Todo vive en el módulo de experiencia `modulos.js`, cargado después de `base.js` y antes de `unificado.js`, sin modificar la base (ADR-005). El estado propio es `S.x` y la configuración, `cfg/experiencia`.

| Pieza | Decisión | Requisitos |
|---|---|---|
| Rutas públicas | `xRoute` agrega `#experiencia`, `#solicitud`, `#mis-solicitudes` y `#caso-<radicado>`; `xShell` pinta cada pantalla y `xRefresh` la repinta con los datos | FR-001, FR-018 |
| Formulario | Un solo `xCasoForm(el, pre)` sirve a `#solicitud`, al final de una encuesta y al reporte de equipos; `pre` precarga servicio, tipo, descripción y origen | FR-002, FR-029 |
| Anonimato | Un par de radios conmuta la visibilidad de los campos `.xid` y `xCrearCaso` guarda vacíos el nombre, el correo, el programa y la facultad | FR-004, FR-011, NFR-001 |
| Radicado | `xRadicado` lee e incrementa `contadores/casos-AAAA` dentro de `withLease` (1,2 s) y formatea `CRAI-AAAA-NNNNN` | FR-008, NFR-003 |
| Persistencia | `casos/{uid}` con un mapa `radicado → caso`; `xUpsert` crea o actualiza el documento; la línea de tiempo es un mapa de eventos con clave por tiempo | FR-009, FR-014 |
| Gestión interna | `casosInternos/{radicado}` guarda `responsableUid`, `notas` y `alertas`, separado del caso que ve el usuario | FR-014, FR-021, FR-024 |
| Actualización | `xCasoUpd(c, patch, entrada, autor, interno)` es el único camino de escritura: siempre actualiza `actualizado`, agrega el evento y, si aplica, la parte interna | FR-012, FR-013, FR-021 |
| Vencimiento | `xVence` y `xVencido` se calculan sobre `nivelDesde` y las `horas` del nivel; si no hay horas, devuelven `null` y nada vence | FR-023 |
| Correo | `xMail` escribe en `cola/{uid}` con `estado:'en_cola'`; ningún camino envía (ADR-008). `xbCorreo` muestra la cola completa y el estado del envío | FR-025, FR-026, NFR-004 |
| Roles | `TABS` declara `xcasos` para `XR` (superadmin, admin, responsable) y `xcorreo` para `XA`; `xbCasos` filtra por `responsableUid` cuando el rol es responsable | FR-019, FR-020 |
| Render idempotente | Firmas `S.x.detSig`, `S.x.daSig` y `S.x.sdetSig` evitan repintar el detalle y perder lo escrito | FR-015, FR-021 |

## Riesgos y deuda

- **SEC-03** (`contadores: write interact`): un usuario autenticado puede alterar el consecutivo. Mitigación real solo en el servidor (`siguiente_radicado()` del esquema preparado).
- **SEC-04:** el rol y la visibilidad de las pestañas se deciden en el cliente; las notas internas y `casosInternos` dependen de que la regla de acceso sea `admin`.
- **R-05:** orden de carga. `modulos.js` depende de `base.js` (`withLease`, `audit`, `openForm`, `tbl`, `esc`) y lo extiende por envoltura.
- **Q-011:** sin `horas` por nivel, FR-023, FR-024 y las `alertas_vencimiento` del esquema quedan sin disparador.
- **Q-015:** un cambio de nomenclatura obliga a agregar un tipo nuevo a `CASO_TIPOS` conservando el histórico (nunca a renombrar los existentes).
- **Duplicación de un hecho:** el estado del envío está en `cfg/experiencia.correoEstado` (lo que lee este módulo) y en `cfg/general.correo.estado`. Debe quedar uno solo.
- **TD-011:** no hay suite de regresión versionada; los casos de esta spec no están automatizados.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), tareas T-012 en adelante.

1. Respuesta del CRAI a Q-015 (nomenclatura) y Q-011 (plazos y responsables por nivel).
2. Generación del consecutivo en el servidor y validación de estados y autoría (SEC-03, NFR-008).
3. Decisión sobre el anonimato real y sobre los enlaces de seguimiento con token.
4. Verificación de los AC sin evidencia y automatización como suite de regresión.
5. Auditoría de accesibilidad y prueba en celular de 390 px (NFR-005, NFR-006).
6. Unificación del estado del envío de correo en un único lugar.
