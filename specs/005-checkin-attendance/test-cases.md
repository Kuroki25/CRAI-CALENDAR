# Spec 005 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md). **Ninguno se ha ejecutado con evidencia conservada:** la columna «Evidencia existente» está vacía en todos.
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://` con Playwright (Chromium), CDN y fuentes externas bloqueadas, escritorio 1366 × 900 e iPhone 13 emulado. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Acceso:** en el runtime local, `isOwner()` y `canEdit()` devuelven lo mismo, así que el panel se abre siempre como **superadministrador** (`#admin`, botón «Administración» de la barra del entorno local). El rol personal de atención no es reproducible localmente: requiere la versión publicada o fijar `S.owner = false` con un registro en `roles`.
>
> **Reloj:** los casos de tolerancia exigen controlar el tiempo. Se fija con `page.clock` o creando las reservas con `ini` calculado a partir de `nowMin()` en la misma página.
>
> **Datos:** catálogo real y datos **ficticios** (usuaria «Ana Ruiz Prueba», identificación `1000000001`, código de reserva `CR-261207-AB1CD`). Nunca datos personales reales.
>
> Selectores reales verificados por grep sobre `js/base.js`, `js/modulos.js` y `css/estilos.css`:
> - validación: `#chkForm`, `#chkCode`, `#chkOut`;
> - lista y lote: `#rQ`, `#rF`, `#rE`, `#noShow`;
> - acciones: `[data-ci]`, `[data-co]`, `[data-cx]`, `[data-js]`, `[data-nv]`;
> - diálogos: `#dlg`, `#cdTxt` (`confirmDlg`), `#ndV`, `#ndE`, `#ndOk` (`numDlg`);
> - QR: `#cqr`, `[data-qr]`;
> - políticas y calendario: `#edPol`, `#cF`, `#cI`, `#sgrid`, `#dd`;
> - estados: `.st-confirmada`, `.st-en_curso`, `.st-finalizada`, `.st-inasistencia`, `.st-justificada`, `.st-cancelada`;
> - error de la validación: `.err[role="alert"]`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Versión publicada con un integrante con rol `atencion`: abrir `#admin` y leer `#snav` | Hay un botón «Reservas y asistencia»; no hay «Políticas de reserva», «Usuarios y roles», «Configuración» ni «Auditoría» | — (no reproducible en el runtime local) |
| TC-002 | AC-002 | Crear la reserva ficticia de hoy; en `#admin` elegir «Reservas y asistencia»; escribir `cr-261207-ab1cd` en `#chkCode`; enviar `#chkForm` | `#chkOut` contiene el código, el recurso del catálogo, el horario, «Ana Ruiz Prueba (1000000001)» y `.st-confirmada`; hay un `[data-ci]` | — |
| TC-003 | AC-003 | Escribir `CR-000000-ZZZZZ` en `#chkCode` y enviar | `#chkOut` tiene un `.err` con `role="alert"` y el texto «No existe una reserva con el código CR-000000-ZZZZZ.»; no hay `[data-ci]` | — |
| TC-004 | AC-004 | Completar una reserva directa; leer `#cqr`; luego abrir `#mis-reservas` y leer `[data-qr]` | Con qrcodejs: `#cqr` contiene un `canvas` o `img`. Con el CDN bloqueado: el `textContent` de `#cqr` y de `[data-qr]` es exactamente el código de la reserva | — |
| TC-005 | AC-005 | Validar el código de una reserva de mañana; después, una de hoy que empieza en más de 30 minutos | Primer caso: nota «La reserva no corresponde a la fecha de hoy.». Segundo: «Faltan más de 30 minutos para el inicio.» | — |
| TC-006 | AC-006 | Reserva confirmada de hoy iniciada hace 25 minutos (tolerancia 15), sin procesar inasistencias; validar su código | La nota dice que la tolerancia de 15 minutos venció y que registrar la llegada es una excepción administrativa; `[data-ci]` sigue presente y habilitado | — |
| TC-007 | AC-007 | Validar la reserva y pulsar `[data-ci]` de un Cubículo individual | La reserva queda con `estado === 'en_curso'` y `checkin.t`, `checkin.por` definidos; la fila muestra `.st-en_curso` y «Entrada HH:MM»; aparece `[data-co]` | — |
| TC-008 | AC-008 | Reserva de Sala de estudio en grupo con `personas = 6`; pulsar `[data-ci]`; escribir `9` en `#ndV` y pulsar `#ndOk`; luego `6` y aceptar | Primer intento: `#ndE` visible con «Escribe un número entre 1 y 8.» y el diálogo abierto. Segundo: `checkin.asistentes === 6` y la reserva en `en_curso` | — |
| TC-009 | AC-009 | Reserva de Computador (`c-puesto-pc`, capacidad 1); pulsar `[data-ci]` | No se abre `#dlg`; la reserva pasa directo a `en_curso` y `checkin.asistentes` no existe | — |
| TC-010 | AC-010 | Recorrer los recursos activos del catálogo y comprobar `esEquipo` sobre una reserva de cada categoría | Ningún recurso activo da `true`; ninguna fila ofrece «Registrar entrega» ni «Registrar devolución» | — |
| TC-011 | AC-011 | Reserva de hoy 10:00–12:00 en `en_curso`, reloj en 10:40; pulsar `[data-co]`, escribir una observación en `#cdTxt` y aceptar | Estado `finalizada` con `checkout.t` y `checkout.obs`; en `ocupacion/{recursoId}__{fecha}` las claves `1000`…`1030` siguen con el código y las claves desde `1045` ya no existen | — |
| TC-012 | AC-012 | Como superadministrador, «Políticas de reserva» → `#edPol`; leer las opciones de tolerancia; elegir 20 y guardar; volver a validar una reserva vencida | El `select` tiene exactamente 10, 15 y 20 minutos; tras guardar, `cfg/general.toleranciaMin === 20` y los avisos y el texto del lote dicen 20 minutos | — |
| TC-013 | AC-013 | Dos reservas confirmadas de hoy sin llegada, iniciadas hace 30 minutos, una que termina en el futuro y otra ya terminada; pulsar `#noShow` y aceptar en `#dlg` | El diálogo anuncia 2 reservas y la tolerancia en minutos; al aceptar, ambas quedan en `inasistencia` con `.st-inasistencia`, la que sigue vigente libera sus franjas desde la franja en curso, la ya terminada no cambia la ocupación, y el aviso final informa cuántas se registraron | — |
| TC-014 | AC-014 | Sin reservas vencidas, pulsar `#noShow` | No se abre `#dlg`; el aviso dice «No hay reservas con la tolerancia de 15 minutos vencida.»; ninguna reserva ni franja cambia | — |
| TC-015 | AC-015 | Reserva confirmada vencida; adelantar el reloj 6 horas **sin** pulsar `#noShow`; recargar y leer el estado y la grilla | La reserva sigue `confirmada` y su franja sigue ocupada; buscar `setInterval` y `setTimeout` en `base.js` confirma que ninguno invoca `procesarInasistencias` | — |
| TC-016 | AC-016 | Reserva en `inasistencia`; pulsar `[data-js]`, escribir el motivo en `#cdTxt` y aceptar | Estado `justificada` con `justificacion` guardada; la fila muestra `.st-justificada` y «Inasistencia justificada»; el diálogo advirtió sobre el historial de cumplimiento | — |
| TC-017 | AC-017 | Reserva `confirmada` de hoy 09:00–11:00, reloj en 09:30; pulsar `[data-cx]` con motivo | Estado `cancelada`; el `historial` incluye «Cancelada por el CRAI»; **ninguna** clave de `0900` a `1045` queda con el código en la ocupación | — |
| TC-018 | AC-018 | Pulsar `[data-nv]` dos veces con textos distintos | `novedades` tiene dos elementos con `t`, `por` y `texto`; la columna «Registro» muestra ambas líneas | — |
| TC-019 | AC-019 | Escribir `1000000001` en `#rQ` y elegir «Inasistencia» en `#rE` | Solo se listan las reservas de esa identificación en ese estado, ordenadas de la fecha y hora más recientes a las más antiguas | — |
| TC-020 | AC-020 | Ejecutar llegada, salida, justificación y un lote de inasistencias; leer el `historial` de cada reserva y la pestaña «Auditoría» | Cada reserva suma entradas con `accion` y `por` igual al nombre del rol; «Auditoría» lista «Registró llegada», «Registró salida», «Justificó inasistencia» y «Procesó inasistencias» con su detalle | — |
| TC-021 | AC-021 | Usuario ficticio con 4 reservas: 1 `inasistencia`, 1 `justificada` y 2 `finalizada`; abrir «Usuarios y roles» | Su fila muestra 4 reservas, 1 inasistencia y 75 % de cumplimiento | — |
| TC-022 | AC-022 | «Calendario de reservas»: fijar `#cF` en hoy y pulsar una franja ocupada del `#sgrid` | Se abre `#dlg` con el detalle de la reserva y, en `#dd`, los mismos botones de acción de la pestaña «Reservas y asistencia» | — |
| TC-023 | AC-023 | Confirmar una reserva directa y leer el panel de confirmación | Dice «Presenta este QR al llegar» y la nota de tolerancia con el valor vigente de `cfg().toleranciaMin`, no un número fijo | — |
| TC-024 | AC-024 | Como usuario (`#inicio`, `#mis-reservas`, `#buscar`) con reservas de otra persona que ya tienen llegada registrada; además, crear una reserva con el nombre ficticio `<img src=x onerror=alert(1)>` y validarla | Ninguna vista de usuario muestra nombre, identificación ni correo de terceros; en `#chkOut` y en la tabla el nombre aparece como texto escapado y no se ejecuta nada | — |

## Regresión

El escenario 7 de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos), «Ingreso con código; procesar inasistencias tras la tolerancia», está `PENDING` y corresponde a esta spec. Lo cubren **TC-002, TC-007, TC-011 y TC-013**; se propone sumar **TC-014** (lote vacío) y **TC-015** (el proceso no es automático), porque son los que protegen la corrección de BR-034 frente a la descripción anterior.
