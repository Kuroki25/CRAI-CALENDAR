# Spec 003 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` (y `plataforma/index.html`) por `file://`, o `prototipo-unificado/` servido en `http://localhost:8765`, con Playwright (Chromium), CDN y fuentes bloqueadas, escritorio de 1366 × 900 e iPhone 13 emulado. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real y datos **ficticios** (por ejemplo «Ana Prueba», identificación `123456`, correo `ana@uao.edu.co`, como en t27 y t28). Nunca datos personales reales. Los casos que requieren una base compartida (TC-010, TC-011) no son reproducibles con `localStorage` aislado.
>
> Selectores reales verificados por grep en `js/base.js`, `js/unificado.js` y `js/perfil-encuesta.js`:
> - panel y formulario: `#drawer`, `#rform`, `#rerr`, `#dmsg`, `#rgo`, `#dx`;
> - horario: `#tIni`, `#tFin`, `#tInfo`;
> - datos: `#pNom`, `#pCod`, `#pTipo`, `#pMail`, `#pProg`, `#pSave`, `#pLey`;
> - reserva: `#rPers`, `#rMot`, `#rObs`, campos adicionales `[id^="x_"]`;
> - confirmación: `.okbox`, `.code`, `.st`, `#cqr`;
> - mis reservas: `#mislist`, `.ritem`, `[data-qr]`, `[data-cancel]`, `#dlg`, `#toast`;
> - entrada al formulario: `#grid .c` (grilla) y `#ufTipo`, `.u-go`, `[data-exp]`, `[data-sel]`, `#uSbGo`, `#uRec`, `#uRecA`, `#uRecGo` (flujo unificado);
> - campo de perfil (spec 015): `#prDin`, `#prProg`, `#prFac`, `#prDep`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Fijar `S.f.cat='c-sala-grupal'`, repintar la grilla y pulsar la primera celda `#grid .c:not([disabled])` | `#drawer` visible con `#rform` y `#rgo`; `S.sel` con recurso, fecha, `ini` y `fin` | t10 |
| TC-002 | AC-002 | Abrir el formulario de `c-sala-cap` y luego de `c-cubiculo` | Primero «Este recurso requiere aprobación del personal CRAI.» y «Enviar solicitud»; después «La reserva se confirma de inmediato.» y «Confirmar reserva» | — |
| TC-003 | AC-003 | Con el formulario abierto en 10:00–10:15, elegir 11:00 en `#tFin` | `S.sel.fin === 660`; `#tInfo` incluye «10:00 a 11:00 (60 min)» y «Horario libre»; la grilla marca el rango | t11, t9 (parcial) |
| TC-004 | AC-004 | Con el formulario abierto, escribir en `ocupacion/{recursoId}__{fecha}` una franja del rango desde otra sesión | `#tInfo` pasa a «Este horario ya no está libre» sin recargar | — |
| TC-005 | AC-005, AC-006 | Abrir el formulario de una sala en grupo (capacidad 8) y leer la etiqueta de `#rPers` y los campos `[id^="x_"]`; completar y confirmar | Etiqueta «Personas que usarán la sala, incluyéndote (1 a 8)», `max="8"`; la reserva guarda los campos adicionales en `extra` | t25, t26 (parcial) |
| TC-006 | AC-007, AC-009 | Completar el formulario sin el campo de perfil y pulsar `#rgo` | `Object.keys(S.mis).length` no cambia; `#rerr` contiene «Revisa lo siguiente» y el mensaje de la regla | t26, t9, t11 |
| TC-007 | AC-008 | Unitaria: llamar a `validar(r, s, p, pers)` con un caso por regla (fecha pasada, anticipación excedida, día sin servicio, fuera de horario, duración menor al mínimo, duración mayor al máximo, personas no enteras, personas sobre la capacidad, límite por día, límite por semana, cruce con reserva propia, rango ocupado) | Cada caso devuelve **exactamente** el mensaje de la tabla «Reglas de negocio aplicadas» de [spec.md](spec.md) | — |
| TC-008 | AC-013 | Confirmar una reserva para una fecha conocida y leer el registro en `S.mis` | `codigo` cumple `/^CR-\d{6}-[A-Z0-9]{5}$/` con la fecha de la reserva; están `uid`, `recursoId`, `fecha`, `ini`, `fin`, `personas`, `estado`, `creada`, `datos`, `extra` e `historial` | t25, t26, t27, t28 (parcial) |
| TC-009 | AC-014, AC-015 | Con perfil Estudiante guardado, completar el flujo y confirmar | `datos` con nombre, identificación, correo, tipo, campo de perfil, motivo y observaciones; `historial[0].accion === 'Reserva confirmada'`; `perfiles/{uid}` actualizado | t26, t27, t28 |
| TC-010 | AC-010 | Dos contextos de navegador sobre la misma base (versión publicada o *backend*): A y B confirman el mismo recurso, fecha y rango de forma simultánea | Una reserva se crea; la otra muestra «Otra persona acaba de reservar ese horario. Elige otra franja.»; `ocupacion` tiene un solo `rid` por franja | — |
| TC-011 | AC-011 | Mantener tomado el *lease* de `ocupacion/{recursoId}__{fecha}` por otro `holder` durante más de 10 intentos y confirmar | Mensaje «El recurso está recibiendo otras solicitudes en este momento. Intenta de nuevo en unos segundos.»; sin franjas escritas ni reserva creada | — |
| TC-012 | AC-012 | Forzar un fallo de `putItem` (por ejemplo, denegando la escritura de `reservas/{uid}`) tras un `claim` exitoso | `#rerr` con el error; las franjas del rango vuelven a estar libres (`release`); `S.mis` sin la reserva | — |
| TC-013 | AC-016, AC-017, AC-018 | Confirmar una reserva directa con el CDN bloqueado y leer `#drawer` | «Reserva confirmada», `.code` con el código, espacio, fecha larga, horario, ubicación, estado, nota de tolerancia de 15 minutos, `#cqr` con el código en texto y el aviso de que el correo no está activo | t25, t27, t9 (parcial) |
| TC-014 | AC-019, AC-020 | Con una reserva confirmada que empieza en más de 30 min, abrir `#mis-reservas`, pulsar `[data-cancel]` y confirmar en `#dlg` | `S.mis[code].estado === 'cancelada'` con `cancelada` ISO; `historial` con «Cancelada por el usuario»; las franjas libres en `ocupacion`; `#toast` «Reserva cancelada. El horario quedó libre.» | — |
| TC-015 | AC-021 | Con una reserva confirmada que empieza en menos de 30 min, abrir `#mis-reservas` | Sin `[data-cancel]`; texto «Ya no se puede cancelar (límite: 30 min antes)» | — |
| TC-016 | AC-022 | Reservar una sala en grupo para 4 personas; registrar el ingreso con 3 asistentes (spec 005) y abrir el resumen de administración | `personas: 4` y `checkin.asistentes: 3`; el panel de salas grupales muestra «Personas declaradas» y «Personas que asistieron» | — |
| TC-017 | AC-023 | Abrir el formulario con un acceso sin permiso de escritura (`S.writeBlocked`) | Panel con «Tu acceso actual permite consultar la disponibilidad, pero no crear reservas. Pide acceso de participante al equipo CRAI.»; sin `#rform` | — |
| TC-018 | AC-024 | Pulsar `#rgo` dos veces en menos de un segundo con el formulario válido | Una sola reserva en `S.mis`; el botón muestra «Reservando…» y queda deshabilitado mientras se guarda | — |
| TC-019 | AC-026 | Revisar «Mis reservas» y la grilla con reservas de otros usuarios en la base | No aparecen nombres, identificaciones ni correos ajenos | — |
| TC-020 | AC-027 | Completar una reserva en iPhone 13 emulado | `document.documentElement.scrollWidth <= innerWidth + 1`; sin errores de página | t25, t28 |
| TC-021 | AC-025 | Escribir directamente `reservas/{uid}` con `estado:'confirmada'` en un recurso con aprobación, sin pasar por el formulario | Hoy la escritura **se acepta**: confirma SEC-02 y R-01. El caso pasa a esperar un rechazo cuando exista la validación en el servidor (spec 023) | — |

## Regresión

Entran en la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos):

| Escenario mínimo | Casos de esta spec |
|---|---|
| 1. Un estudiante reserva un cubículo disponible | TC-001, TC-003, TC-008, TC-009, TC-013 |
| 2. Otro usuario intenta la misma franja → conflicto | TC-010 (y TC-006 para el aviso previo «Ese horario ya está ocupado…») |
| 3. Sala en grupo con personas ≤ capacidad; con más → error | TC-005, TC-007 |
| 5. Cancelación ≥ 30 min antes; dentro del límite, el botón no aparece | TC-014, TC-015 |
| 8. Límites por día y semana según el tipo de usuario | TC-007 |
| 9. Duración por encima del máximo → aviso con ajuste, sin recorte silencioso | TC-007 (mensaje de `validar`); el ajuste ofrecido es 001/FR-014 |
| 10. Recomendaciones no aceptadas → no se confirma; aceptadas → se guardan con su versión | TC-006 y 001/TC-017, TC-018 (BR-021 pertenece a la spec 001) |

Los casos TC-010, TC-011 y TC-021 exigen una base compartida o reglas de acceso reales: quedan fuera de la suite que corre por `file://`.
