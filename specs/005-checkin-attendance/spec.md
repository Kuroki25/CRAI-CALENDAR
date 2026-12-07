# Spec 005 · Ingreso, salida, inasistencias y justificaciones

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: `PENDING` |
| Implementación | IMPLEMENTED en el prototipo (F-04). Inasistencias **manuales** (BR-034); automatización `PENDING` (Q-010) |
| Verificación | **Ninguna.** F-04 figura «Reportada» en [../../docs/product/project-status.md](../../docs/product/project-status.md): se dice que se probó y no se conservaron los scripts. No hay script t1…t28 que cubra esta capacidad |
| Aprobación | **Parcial** (`project-status.md`, F-04). La liberación automática está sin decidir (Q-010) |
| Fuente | `references/source-documents/01-crai-reserva-plataforma.txt` §11 «Check-in y prevención de reservas fantasma» y §12 (rol Personal de atención); `00-contexto-completo-2026-12-03.md` §«Usar el espacio» y §«Ciclo de una reserva» |
| Código | `references/original-prototype/prototipo-unificado/js/base.js` (`validarCodigo`, `checkIn`, `checkOut`, `justificar`, `cancelarStaff`, `novedad`, `procesarInasistencias`), `js/modulos.js` (`numDlg`, `esGrupal`), `css/estilos.css` (`.st-*`) |

## Principio

Una reserva solo cuenta como uso real cuando el personal del CRAI registra la llegada; si nadie llega dentro de la tolerancia, el espacio vuelve a estar disponible y la inasistencia queda registrada.

## Problema

- Sin registro de llegada no se distingue una reserva usada de una «reserva fantasma» (S01 §11), y el espacio queda ocupado en la grilla aunque esté vacío.
- El CRAI necesita controlar la ocupación real y reducir inasistencias (S00 §«Objetivo para el CRAI»), y conocer cuántas personas llegan frente a las declaradas en salas en grupo (BR-035).

### AS-IS documental frente al comportamiento real

Esta spec corrige una descripción incorrecta del contexto anterior.

- S01 §11 pide «Liberación automática cuando no se presenta el usuario, según las reglas configuradas» y S00 §«Usar el espacio» dice «si no llega, la reserva se marca como inasistencia y el espacio se libera», en voz pasiva, lo que se leyó como un proceso automático.
- En el prototipo **no existe ningún automatismo**: `procesarInasistencias` está enlazada únicamente al botón `#noShow` de la pestaña «Reservas y asistencia» (`$('#noShow').onclick=procesarInasistencias`) y no hay temporizador ni trabajo de servidor. Una reserva vencida sigue ocupando la franja hasta que una persona del personal abre la plataforma y ejecuta la acción (FR-012).
- El esquema SQL preparado tiene la función `procesar_inasistencias()` y su programación `cron.schedule('inasistencias','*/5 * * * *', …)` **comentada**: es el candidato de automatización, no un hecho.

```mermaid
flowchart LR
  subgraph AS-IS documental
    D1[Vence la tolerancia] --> D2[El sistema libera<br/>y marca inasistencia]
  end
  subgraph TO-BE real implementado
    R1[Vence la tolerancia] --> R2[La franja sigue ocupada]
    R2 --> R3[El personal abre Administración ›<br/>Reservas y asistencia]
    R3 --> R4[«Procesar inasistencias vencidas»<br/>+ confirmación]
    R4 --> R5[inasistencia + liberación<br/>del tiempo restante]
  end
```

## Flujo

```mermaid
stateDiagram-v2
  confirmada --> en_curso: Registrar llegada (checkIn)
  en_curso --> finalizada: Registrar salida (checkOut)
  confirmada --> inasistencia: «Procesar inasistencias vencidas» (manual)
  inasistencia --> justificada: Justificar (justificar)
  confirmada --> cancelada: Cancelar (cancelarStaff)
  pendiente --> cancelada: Cancelar (cancelarStaff)
```

```mermaid
sequenceDiagram
  participant U as Usuario
  participant P as Personal de atención
  participant A as Reservas y asistencia
  U->>P: Presenta el QR o dice el código CR-AAMMDD-XXXXX
  P->>A: Escribe o escanea el código en #chkCode y pulsa «Validar»
  A-->>P: Ficha con recurso, horario, usuario, estado y aviso si aplica
  P->>A: «Registrar llegada»
  A-->>P: Si la capacidad del recurso es > 1, pide cuántas personas llegaron
  A->>A: estado en_curso, checkin{t, por, obs, asistentes?}, historial y auditoría
```

## Requisitos funcionales

Todos con estado IMPLEMENTED (prototipo), salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | La pestaña «Reservas y asistencia» del panel de Administración está disponible para los roles superadministrador, administrador CRAI y personal de atención | S01 §12 | `TABS` (`['reservas','Reservas y asistencia',ALL]`), `ALL`, `renderSideNav` |
| FR-002 | El personal valida la reserva escribiendo o escaneando el código en el campo «Validar reserva, QR o código de barras». La búsqueda normaliza a mayúsculas y exige coincidencia exacta con el código de la reserva; si no existe, muestra «No existe una reserva con el código …» | S01 §11 | `validarCodigo`, `#chkForm`, `#chkCode`, `#chkOut` |
| FR-003 | La reserva confirmada muestra su QR al usuario, que codifica **el código de reserva** (`CR-AAMMDD-XXXXX`) y nada más. Se genera con qrcodejs 1.0.0 por CDN con versión fija; si la librería no cargó, se muestra el código como texto | S01 §11; ADR-007 | `qr`, `confirmacion` (`#cqr`), `renderMis` (`[data-qr]`) |
| FR-004 | La ficha de validación muestra código, recurso, fecha y horario, usuario con su identificación y estado, y un aviso cuando la reserva no es de hoy, cuando faltan más de 30 minutos para el inicio o cuando la tolerancia ya venció («La tolerancia de N minutos ya venció. Registrar la llegada es una excepción administrativa.») | S01 §11 («Permitir excepciones administrativas») | `validarCodigo` |
| FR-005 | «Registrar llegada» solo aparece en reservas `confirmada` y pasa la reserva a `en_curso`, guardando `checkin:{t, por, obs, asistentes?}` | S01 §11; BR-033 | `accionesReserva` (`[data-ci]`), `checkIn` |
| FR-006 | Al registrar la llegada en un recurso que no es equipo y cuya capacidad es mayor que 1, se pide cuántas personas llegaron frente a las declaradas («el usuario declaró N persona(s). ¿Cuántas llegaron?»), como entero entre 1 y la capacidad del recurso. Hoy aplica a 15 de los 63 recursos activos; los 48 de capacidad 1 (cubículos y computadores) no lo piden | BR-035; S00 §«Usar el espacio» | `checkIn`, `numDlg` (`#ndV`, `#ndE`, `#ndOk`) |
| FR-007 | Si el recurso pertenece a un grupo de clase `equipo`, las acciones se rotulan «Registrar entrega» y «Registrar devolución» y piden el estado del equipo al entregarlo y al recibirlo. Hoy **ningún recurso activo** es de esa clase (`g-equipos` y `POR-01` están inactivos): la rama existe sin datos | S01 §12 | `esEquipo`, `checkIn`, `checkOut` |
| FR-008 | «Registrar salida» pasa `en_curso → finalizada`, guarda `checkout:{t, por, obs}` y, si la reserva es de hoy, libera las franjas restantes desde la franja de 15 minutos en curso. El diálogo lo anuncia: «Las franjas restantes quedarán libres.» | S01 §11 («Registro de finalización») | `accionesReserva` (`[data-co]`), `checkOut`, `release` |
| FR-009 | La tolerancia de llegada es un dato de configuración con tres valores (10, 15 o 20 minutos; hoy 15), guardado en `cfg/general.toleranciaMin` y editable solo por el superadministrador en «Políticas de reserva» | BR-033; S01 §11 | `cfg`, `bPoliticas`, `#edPol`, `saveCfg` |
| FR-010 | El personal ejecuta «Procesar inasistencias vencidas». Entran las reservas `confirmada` sin `checkin` cuyo inicio más la tolerancia ya pasó. La confirmación dice «N reserva(s) confirmada(s) superaron la tolerancia de N minutos sin registro de llegada. Se marcarán como inasistencia y se liberará el tiempo restante.»; al aceptar, cada una pasa a `inasistencia` con el detalle «Inasistencia (tolerancia N min vencida)» y, si es de hoy y aún no terminó, se libera desde la franja en curso | BR-034; S01 §11 | `#noShow`, `procesarInasistencias`, `release`, `patchItem` |
| FR-011 | Si no hay reservas vencidas, la acción no cambia nada e informa «No hay reservas con la tolerancia de N minutos vencida.» | Implementación | `procesarInasistencias` |
| FR-012 | El paso a `inasistencia` y la liberación **dependen de que una persona del personal abra la plataforma y ejecute la acción**: no hay temporizador, trabajo programado ni servicio de servidor. Mientras no se ejecute, la franja sigue ocupada y el registro de llegada sigue siendo posible como excepción administrativa (FR-004) | BR-034; Q-010 | `procesarInasistencias` (único enlace: `#noShow`); `procesar_inasistencias()` y `cron.schedule` comentado en `despliegue/crai_reserva_schema.sql` |
| FR-013 | El personal justifica una inasistencia con un motivo de excepción: `inasistencia → justificada`, se guarda `justificacion` y se advierte «La inasistencia no contará en el historial de cumplimiento del usuario.» | S01 §11 («Permitir excepciones administrativas», «Historial de cumplimiento») | `accionesReserva` (`[data-js]`), `justificar` |
| FR-014 | El personal cancela una reserva `pendiente` o `confirmada` con motivo obligatorio; se liberan **todas** sus franjas y el historial registra «Cancelada por el CRAI». Es una acción distinta de la cancelación del usuario (BR-032) | S01 §12 («Gestión de reservas») | `accionesReserva` (`[data-cx]`), `cancelarStaff`, `release` |
| FR-015 | El personal registra una novedad u observación sobre cualquier reserva; se acumulan en `novedades:[{t, por, texto}]` sin reemplazar las anteriores y se ven en la columna «Registro» | S01 §12 («Reporte de novedades») | `accionesReserva` (`[data-nv]`), `novedad`, `bReservas` |
| FR-016 | La lista de «Reservas y asistencia» permite buscar por código de reserva, nombre o identificación, filtrar por fecha y por cualquiera de los ocho estados de `ESTADOS`, muestra hasta 300 filas ordenadas de la más reciente a la más antigua y una columna «Registro» con la entrada, la salida, sus observaciones y las novedades | S01 §12 («Consulta de reservas») | `bReservas`, `#rQ`, `#rF`, `#rE`, `S.res` |
| FR-017 | Toda acción de esta spec agrega una entrada al historial de la reserva con el rol que la ejecutó y una entrada de auditoría con acción y detalle. La auditoría solo se escribe si el visitante tiene acceso de edición | S01 §12 («Reportes y auditoría») | `patchItem`, `audit`, `ROLN`, `bAuditoria` |
| FR-018 | «Usuarios y roles» muestra el historial de cumplimiento por usuario: reservas, inasistencias y porcentaje de cumplimiento `100 × (1 − inasistencias / reservas)`. Las justificadas no cuentan como inasistencia porque cambian de estado | S01 §11 («Historial de cumplimiento») | `bUsuarios` |
| FR-019 | Las mismas acciones están disponibles desde el detalle de una franja ocupada del «Calendario de reservas» | Implementación | `detalleStaff`, `bindAcciones` |
| FR-020 | En la confirmación de su reserva el usuario lee «Presenta este QR al llegar» y la nota de tolerancia con los minutos vigentes de la configuración, no un número escrito a mano | BR-033; S01 §11 | `confirmacion` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Las transiciones de estado se validan también en el servidor antes de producción: hoy cualquier usuario autenticado puede escribir su propio documento de reservas y la ocupación | PENDING (SEC-01, SEC-02; ver [../023-server-side-validation/spec.md](../023-server-side-validation/spec.md)) |
| NFR-002 | La autorización por rol de la pestaña y de las acciones se decide en el cliente; la protección real depende de las reglas del runtime | PENDING (SEC-04) |
| NFR-003 | Privacidad: la identificación, el nombre y el correo de quien reservó solo se ven en el panel de Administración, nunca en vistas de usuario (BR-008, Ley 1581 de 2012) | IMPLEMENTED |
| NFR-004 | Todo dato interpolado en la ficha de validación, la tabla y los diálogos se escapa con `esc()` | IMPLEMENTED |
| NFR-005 | Sin dependencia de red para operar: si qrcodejs no carga, el código se muestra como texto y la validación por código sigue funcionando | IMPLEMENTED |
| NFR-006 | La auditoría de estas acciones debe ser inmutable en producción | PENDING ([../020-institutional-integrations/spec.md](../020-institutional-integrations/spec.md), [../023-server-side-validation/spec.md](../023-server-side-validation/spec.md)) |
| NFR-007 | Accesibilidad WCAG 2.1 AA en los diálogos (`<dialog>`, foco devuelto) y en el estado comunicado con texto, no solo con color (`.st-inasistencia`, `.st-justificada`, `.st-en_curso`, `.st-finalizada`) | IMPLEMENTED; auditoría automática PENDING |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-030 | El código `CR-AAMMDD-XXXXX` es la clave que valida el personal y el contenido del QR | FR-002, FR-003 |
| BR-032 | La cancelación del usuario tiene límite de tiempo; la del personal no | FR-014 |
| BR-033 | Tolerancia configurable de 10, 15 o 20 minutos; hoy 15 | FR-004, FR-009, FR-010, FR-020 |
| BR-034 | Inasistencia manual, con liberación del tiempo restante; automatización pendiente | FR-010, FR-011, FR-012 |
| BR-035 | Personas declaradas al reservar frente a asistentes registrados al llegar. **Esta spec cubre el registro al ingresar**; la declaración está en [../003-reservation-booking/spec.md](../003-reservation-booking/spec.md) | FR-006 |
| BR-005, BR-006 | La ocupación vive en `ocupacion/{recursoId}__{fecha}` y se modifica con *lease* | FR-008, FR-010, FR-014 (`release`) |
| BR-008 | La vista pública nunca muestra quién reservó | NFR-003 |

## Dependencias con otros módulos

- [../003-reservation-booking/spec.md](../003-reservation-booking/spec.md): creación de la reserva, su código, el QR de la confirmación, las personas declaradas y la cancelación del usuario.
- [../004-approval-workflow/spec.md](../004-approval-workflow/spec.md): una reserva solo llega a `confirmada` tras la aprobación en Sala de capacitaciones y Sala Digicampus.
- [../002-catalog-availability/spec.md](../002-catalog-availability/spec.md): `release` y el modelo de franjas que esta spec libera.
- [../013-reservation-experience-survey/spec.md](../013-reservation-experience-survey/spec.md): **frontera** — cuando la reserva termina aplican el aviso de 10 minutos (BR-036) y la encuesta de experiencia (BR-037). Q-009 pregunta si deben limitarse a reservas con ingreso registrado.
- [../008-reservation-analytics/spec.md](../008-reservation-analytics/spec.md): la tasa de inasistencia y los indicadores de salas grupales («Personas que asistieron», «Tasa de uso») consumen `estado` y `checkin.asistentes` de esta spec (`salasGrupales` en `modulos.js`).
- [../006-computers-maintenance/spec.md](../006-computers-maintenance/spec.md): el reporte de falla de un computador.
- [../007-administration-catalog/spec.md](../007-administration-catalog/spec.md): «Políticas de reserva» (donde se edita la tolerancia), «Usuarios y roles» y «Auditoría».
- Dependencias para cerrar la automatización: [../020-institutional-integrations/spec.md](../020-institutional-integrations/spec.md) y [../023-server-side-validation/spec.md](../023-server-side-validation/spec.md).

## Fuera de alcance

- Lector de QR con cámara: el prototipo solo tiene un campo de texto donde se escribe o se pega el código que el QR codifica.
- Resolución de códigos de barras de computadores: el campo se rotula «Validar reserva, QR o código de barras», pero `validarCodigo` solo busca por código de reserva (ver preguntas abiertas).
- Control de acceso físico y dispositivos de medición de aforo: S01 §18 los lista como integraciones **futuras**.
- Registro de asistencia de eventos con inscripciones (F-23, [../019-events-inventory-recurring/spec.md](../019-events-inventory-recurring/spec.md)).
- Sanciones o bloqueo de usuarios por inasistencias reiteradas: el prototipo calcula el porcentaje de cumplimiento (FR-018) y no aplica ninguna consecuencia.
- Notificación al usuario de su inasistencia: el envío de correo no está activo (BR-055, ADR-008).

## Supuestos

- **A1.** «El usuario escanea el QR al llegar» (S01 §11) se implementó como validación por parte del personal desde el panel, que es la segunda opción que ofrece el mismo párrafo. No se asume un punto de autoservicio.
- **A2.** Registrar la llegada después de vencida la tolerancia es legítimo mientras la reserva siga `confirmada`: el aviso la rotula como «excepción administrativa» (S01 §11) y no la bloquea.
- **A3.** Pedir el número de asistentes a todo recurso de capacidad mayor que 1, y no solo a las salas en grupo, se entiende como una ampliación compatible con BR-035; la medición publicada (`salasGrupales`) solo usa las salas en grupo.
- **A4.** El motivo de la justificación y el de la cancelación del personal se guardan como texto libre; pueden quedar vacíos porque el diálogo no los exige.

## Preguntas abiertas de esta spec

| Pregunta | Estado |
|---|---|
| **Q-010** · ¿Liberación automática de inasistencias o se mantiene el proceso manual del personal? Bloquea cerrar FR-012. Requiere un servicio de servidor que hoy no existe; el candidato escrito y no ejecutado es `procesar_inasistencias()` con `pg_cron`. Mientras siga manual, una reserva vencida puede retener su franja durante horas si nadie ejecuta la acción | Abierta |
| **Q-009** · ¿El aviso de 10 minutos y la encuesta de experiencia se limitan a reservas con ingreso registrado? Afecta la frontera con la spec 013 | Abierta |
| PENDIENTE (sin Q asignada) · El campo dice «Validar reserva, QR o **código de barras**», pero solo resuelve códigos de reserva. ¿Debe validar también el código de barras de un computador y, en ese caso, qué devuelve? | Por asignar |
| PENDIENTE (sin Q asignada) · ¿Existe alguna consecuencia para el usuario con inasistencias reiteradas (límite, suspensión, aviso)? Hoy solo se calcula un porcentaje de cumplimiento | Por asignar |
| PENDIENTE (sin Q asignada) · ¿Debe exigirse el motivo al justificar una inasistencia y al cancelar como personal? Hoy ambos aceptan texto vacío (A4) | Por asignar |
