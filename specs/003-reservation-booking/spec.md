# Spec 003 · Crear, confirmar y cancelar una reserva

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en el prototipo. Funcionalidades responsables: F-02, F-05 y F-06 de [../../docs/product/project-status.md](../../docs/product/project-status.md) |
| Verificación | VERIFIED (prototipo) para los AC marcados en [acceptance-criteria.md](acceptance-criteria.md), con los scripts t9, t10, t11, t25, t26, t27 y t28 del 2026-12-04. Sin pruebas con usuarios |
| Aprobación | **PENDING.** Solo están aprobados explícitamente los insumos citados (PDR-005, PDR-006, PDR-008, PDR-009, PDR-011, PDR-020) |
| Fuente | S01 §9 «Proceso de reserva», §10 «Reglas y políticas de reserva», §11 (QR y tolerancia), §23; S00 §7 |
| Código | `references/original-prototype/prototipo-unificado/js/base.js` (`openDrawer`, `syncTimes`, `updDrawerStatus`, `validar`, `showErr`, `withLease`, `opOcup`, `claim`, `release`, `crearReserva`, `putItem`, `patchItem`, `confirmacion`, `qr`, `renderMis`, `cancelar`, `ESTADOS`); extensiones en `unificado.js` y `perfil-encuesta.js` |
| Modelo de datos | [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) |

## Principio

Una reserva solo existe si pasó **todas** las validaciones del catálogo y del tipo de usuario y si las franjas seguían libres al confirmarla; el usuario se queda con un código, un QR y la posibilidad de cancelar.

## Problema

- El proceso de reserva debe ser **uno solo**, sin duplicar formularios ni procesos (PDR-002, S01 §9).
- Una franja no puede quedar para dos personas (S01 §10 «Evitar dobles reservas», §23 escenario 14).
- Las reglas (duración, anticipación, capacidad, límites por tipo) son **datos administrables**, no código (PDR-005, PDR-009).
- Los mensajes de error son parte del contrato: una migración debe reproducirlos igual (criterio 2 de [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md#criterios-de-equivalencia-funcional)).

No hubo cambio de comportamiento en esta capacidad: no se documenta AS-IS. Lo que cambió fue **cómo se llega** al formulario (spec [001](../001-unified-availability/spec.md)).

## Flujo

```mermaid
sequenceDiagram
  participant U as Usuario
  participant F as Formulario (#drawer)
  participant V as validar()
  participant O as ocupacion/{recursoId}__{fecha}
  participant R as reservas/{uid}
  U->>F: openDrawer (grilla o flujo unificado)
  U->>F: horario, datos, personas, motivo, campos extra, Ley 1581
  F->>V: crearReserva → validar(r, s, p, pers)
  V-->>F: lista de mensajes → showErr en #rerr (no se crea nada)
  F->>O: claim dentro de withLease (ttlMs 1200)
  O-->>F: Conflicto → «Otra persona acaba de reservar ese horario…»
  F->>R: putItem (código CR-AAMMDD-XXXXX)
  F->>O: release si putItem falla (TD-005: dos escrituras, sin transacción)
  F-->>U: confirmacion: código, datos, QR y tolerancia
```

Recorrido de estados **dentro del alcance** de esta spec (el ciclo completo está en [../../docs/product/business-rules.md](../../docs/product/business-rules.md#ciclo-de-vida-de-la-reserva)):

```mermaid
stateDiagram-v2
  [*] --> pendiente: requiere aprobación (BR-031 · spec 004)
  [*] --> confirmada: reserva directa
  confirmada --> cancelada: usuario, ≥ 30 min antes (BR-032)
  pendiente --> cancelada: usuario, ≥ 30 min antes (BR-032)
```

## Requisitos funcionales

Todos con estado IMPLEMENTED (prototipo), salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | Un **solo** formulario de reserva, en el panel lateral `#drawer`, con horario, «Tus datos», «Sobre la reserva», recordar datos y autorización de la Ley 1581. Se abre desde la grilla (`clickCell`) y desde el flujo unificado (001/FR-018); no existe otro formulario | S01 §9; PDR-002 | `openDrawer`, `#rform` |
| FR-002 | El horario se elige en franjas de 15 min entre la apertura y el cierre del recurso; «Finalización» solo ofrece horas posteriores al inicio y, si el inicio supera el fin, el fin se corre al inicio más el intervalo. Se muestran fecha, rango, duración en minutos y si el horario sigue libre («Horario libre» / «Este horario ya no está libre»), actualizado al llegar la ocupación | BR-001; Implementación | `syncTimes`, `updDrawerStatus`, `#tIni`, `#tFin`, `#tInfo` |
| FR-003 | Los campos adicionales del formulario se arman con `grupos.campos` + `categorias.campos`, con su tipo (texto, número, área, opciones, casilla) y su obligatoriedad. No están escritos en el código | S01 §9; BR-019 | `camposDe`, `campoHTML`, `extra` |
| FR-004 | El número de personas se pide con la etiqueta «Personas que usarán la sala, incluyéndote (1 a N)» cuando la capacidad es mayor que 1, y «Número de personas» cuando es 1, con `min`, `max` y `step` del catálogo | BR-016; S01 §9 | `openDrawer`, `#rPers` |
| FR-005 | Antes de crear, `validar()` aplica BR-010 a BR-018 y `crearReserva` agrega el motivo (BR-019), los campos obligatorios del grupo y la autorización de datos (BR-020). Todos los mensajes se muestran juntos en `#rerr` con el título «Revisa lo siguiente», con `role="alert"`, y la vista se desplaza hasta ellos. Con un solo error no se escribe nada | BR-010…BR-020 | `validar`, `crearReserva`, `showErr` |
| FR-006 | Los mensajes de validación son los de la tabla «Reglas de negocio aplicadas» y **no se cambian** sin modificar esta spec | BR-010…BR-020; migration-strategy, criterio 2 | `validar` |
| FR-007 | Al confirmar se toma un *lease* cooperativo de 1200 ms sobre `ocupacion/{recursoId}__{fecha}` (hasta 10 intentos, espera de 150 a 1600 ms más desfase aleatorio), se verifica que ninguna franja del rango tenga otra reserva y se escriben todas juntas. Si alguna está tomada: «Otra persona acaba de reservar ese horario. Elige otra franja.»; si no se consigue el *lease*: «El recurso está recibiendo otras solicitudes en este momento. Intenta de nuevo en unos segundos.» | BR-005, BR-006; S01 §10 | `withLease`, `opOcup`, `claim` |
| FR-008 | La reserva y la ocupación son **dos escrituras no atómicas**: primero `claim`, luego `putItem`. Si `putItem` falla se ejecuta `release` y se informa el error; no queda ocupación huérfana por esa vía. Sin transacción (TD-005) | Implementación; TD-005 | `crearReserva`, `release` |
| FR-009 | El código de reserva es `CR-AAMMDD-XXXXX`: `AAMMDD` es la **fecha de la reserva** y `XXXXX` son 5 caracteres aleatorios en mayúscula | BR-030 | `crearReserva`, `rnd` |
| FR-010 | El estado inicial es `confirmada`, o `pendiente` si el recurso requiere aprobación. El pie del formulario lo anuncia antes de enviar («La reserva se confirma de inmediato.» / «Este recurso requiere aprobación del personal CRAI.») y el botón dice «Confirmar reserva» o «Enviar solicitud» | BR-031; PDR-006 | `openDrawer`, `crearReserva`, `#dmsg`, `#rgo` |
| FR-011 | La reserva se guarda en `reservas/{uid}` bajo su código, con `codigo`, `uid`, `recursoId`, `fecha`, `ini`, `fin`, `personas`, `estado`, `creada`, `datos` (nombre, identificación, correo, tipo de usuario, programa o dependencia, motivo y observaciones), `extra`, `recomendaciones` (001/FR-017) e `historial` | data-model.md | `crearReserva`, `putItem` |
| FR-012 | El historial empieza con «Reserva confirmada» o «Solicitud recibida» por `usuario`, y cada cambio posterior agrega una entrada con fecha, acción y autor | Implementación | `crearReserva`, `patchItem` |
| FR-013 | Con «Recordar mis datos para próximas reservas» marcado, los datos se guardan en `perfiles/{uid}`. El campo de perfil según el tipo de usuario y su sincronización son de la spec 015 (BR-012, BR-059) | PDR-020; BR-059 | `crearReserva`, `campoReserva` (015) |
| FR-014 | La confirmación muestra el código destacado, espacio y su código, fecha larga, horario, ubicación y estado; si está confirmada, el QR y la nota de tolerancia; las instrucciones de uso del recurso cuando existen; el estado real del correo y «Ver mis reservas» | S01 §9; BR-033 | `confirmacion` |
| FR-015 | El QR se genera con la librería `qrcodejs` 1.0.0 sobre el código de la reserva. Si la librería no está disponible, se muestra el código en texto: la reserva nunca queda sin su identificador visible | S01 §11; Implementación | `qr` |
| FR-016 | No se envía ni se simula ningún correo: mientras `cfg.correo.estado` no sea `activo`, la confirmación dice «El envío de correos aún no está activo en la plataforma: guarda este código o consúltalo en Mis reservas.» | BR-055; PDR-003 | `correoEstado` |
| FR-017 | «Mis reservas» separa «Próximas y en curso» del «Historial», muestra el estado con su etiqueta, el QR de las confirmadas, el motivo de rechazo y las reglas del recurso | S01 §9; Implementación | `renderMis`, `ESTADOS` |
| FR-018 | El usuario cancela una reserva `pendiente` o `confirmada` mientras falten más de `cancelacionMinAntes` (hoy 30) minutos para el inicio. Pasado el límite, en lugar del botón aparece «Ya no se puede cancelar (límite: 30 min antes)». La cancelación pide confirmación, libera las franjas, pasa la reserva a `cancelada` con su marca de tiempo y registra «Cancelada por el usuario» | BR-032; S01 §10 | `renderMis`, `cancelar`, `release`, `patchItem` |
| FR-019 | En salas en grupo quedan registradas las **personas declaradas** al reservar (`personas`); los asistentes que llegan los registra el personal al ingresar (`checkin.asistentes`, spec 005). Ambos valores conviven en la misma reserva y permiten comparar declarado frente a asistido | BR-035; S00 §7 | `crearReserva`, `salasGrupales` |
| FR-020 | Quien no tiene permiso de escritura ve el panel con el aviso «Tu acceso actual permite consultar la disponibilidad, pero no crear reservas. Pide acceso de participante al equipo CRAI.» y sin formulario | Implementación | `openDrawer` |
| FR-021 | No se puede enviar dos veces: mientras se guarda, el botón queda deshabilitado con el texto «Reservando…» y un error lo devuelve a su estado inicial | Implementación | `crearReserva`, `S.busy` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Toda la validación de negocio ocurre en el cliente: un usuario autenticado puede escribir su propio `reservas/{uid}` sin pasar por `validar()` (SEC-02, R-01, TD-006) | **Riesgo abierto.** Resolución en la spec [023](../023-server-side-validation/spec.md) |
| NFR-002 | Reserva y ocupación se escriben por separado (TD-005). Mitigación actual: `release` tras un `putItem` fallido. Falta la creación transaccional en el servidor | PENDING para producción |
| NFR-003 | Los textos de las validaciones y el formato del código se conservan en cualquier migración | APPROVED como criterio (migration-strategy, criterios 2 y 4) |
| NFR-004 | Privacidad: la confirmación y «Mis reservas» solo muestran datos del propio usuario; ninguna vista pública dice quién reservó (BR-008, Ley 1581) | IMPLEMENTED |
| NFR-005 | Todo dato interpolado en el formulario, la confirmación y «Mis reservas» se escapa con `esc()` | IMPLEMENTED |
| NFR-006 | Accesibilidad WCAG 2.1 AA: etiqueta visible en cada campo, errores agrupados con `role="alert"`, diálogos `<dialog>` que devuelven el foco, estado comunicado con texto | IMPLEMENTED. Auditoría automática PENDING |
| NFR-007 | Celular de 390 px: el panel de reserva y la confirmación no producen desplazamiento horizontal de la página | VERIFIED (prototipo): t25, t28 |
| NFR-008 | La reserva se completa sin servicios externos: si el CDN está bloqueado, el QR se degrada a texto y nada más depende de la red | IMPLEMENTED (comprobado de hecho: t9, t25, t26, t27 y t28 bloquean el CDN) |
| NFR-009 | Sin datos simulados: los límites, duraciones, capacidades, motivos y tolerancias salen del catálogo y de `cfg/general` | IMPLEMENTED (PDR-003) |

## Reglas de negocio aplicadas

Las reglas viven en [../../docs/product/business-rules.md](../../docs/product/business-rules.md). La columna «Mensaje real» reproduce el texto del código (`validar` y `crearReserva` en `base.js`), que es parte del contrato.

| BR | Qué exige | Mensaje real al usuario | Dónde se aplica |
|---|---|---|---|
| BR-002 | Horario y días de servicio del recurso | «El recurso no presta servicio ese día.» · «El horario debe estar entre HH:MM y HH:MM.» | `validar` |
| BR-004, BR-006 | Rango libre completo al confirmar | «Ese horario ya está ocupado. Elige otra franja.» (previo) · «Otra persona acaba de reservar ese horario. Elige otra franja.» (al confirmar) | `validar`, `claim` |
| BR-005 | Un solo registro de ocupación por recurso y fecha | — | `opOcup` |
| BR-007 | Recurso en mantenimiento o no activo no se reserva | «El recurso no está disponible para reservas en este momento.» | `validar` |
| BR-008 | No mostrar quién reservó | — | `renderMis`, `confirmacion` |
| BR-010 | Nombre ≥ 3 caracteres, identificación, correo válido y tipo de usuario | «Escribe tu nombre completo.» · «Escribe tu código o identificación institucional.» · «Revisa el correo electrónico.» · «Selecciona tu tipo de usuario.» | `validar` |
| BR-011 | Identificación sin puntos, espacios ni comas | Etiqueta «Identificación (sin puntos)»; la limpieza es automática al escribir (`input[data-ident]`, `modulos.js`) | `openDrawer`, `modulos.js` |
| BR-012 | Campo de perfil obligatorio según el tipo | «Indica tu programa académico o dependencia.» en la base; la spec 015 lo sustituye por «Elige tu programa académico de la lista.», «Selecciona tu facultad o el Instituto de Idiomas.», «Elige tu dependencia de la lista.» o «Selecciona el tipo de visitante.» | `validar` + envoltorio de `perfil-encuesta.js` |
| BR-013 | No reservar en el pasado | «El horario elegido ya pasó.» | `validar` |
| BR-014 | Anticipación = mínimo entre recurso y tipo de usuario | «Este recurso se puede reservar con máximo N días de anticipación.» | `validar` |
| BR-015 | Duración entre el mínimo y el máximo del recurso | «La duración mínima es de N minutos.» · «Este espacio se reserva por máximo 2 horas.» (duración formateada) | `validar` |
| BR-016 | Personas: entero ≥ 1 y ≤ capacidad | «Indica el número de personas con un número entero.» · «Esta sala tiene capacidad para N personas: no se puede reservar para M.» | `validar` |
| BR-017 | Máximo de reservas activas por día y por semana | «Alcanzaste el máximo de N reservas por día para tu tipo de usuario.» · «Alcanzaste el máximo de N reservas por semana.» | `validar` |
| BR-018 | Sin cruce con otra reserva propia; respeta `entreReservasMin` | «Ya tienes otra reserva que se cruza con ese horario.» · con holgura configurada: «Debe haber al menos N minutos entre tus reservas.» | `validar` |
| BR-019 | Motivo del catálogo y campos adicionales por grupo | «Selecciona el motivo de la reserva.» · «Completa el campo ETIQUETA.» | `crearReserva` |
| BR-020 | Autorización de tratamiento de datos | «Debes autorizar el tratamiento de datos personales.» | `crearReserva` |
| BR-021 | Recomendaciones de uso obligatorias | «Debes leer y aceptar las recomendaciones de uso del CRAI antes de confirmar la reserva.» | Envoltorio de `crearReserva` en `unificado.js` → 001/FR-017 |
| BR-030 | Código `CR-AAMMDD-XXXXX` | — | `crearReserva` |
| BR-031 | Capacitaciones y Digicampus quedan `pendiente` | «Este recurso requiere aprobación del personal CRAI.» | `openDrawer`, `crearReserva` → spec 004 |
| BR-032 | Cancelación del usuario hasta 30 min antes | «Ya no se puede cancelar (límite: 30 min antes)» · «Reserva cancelada. El horario quedó libre.» | `renderMis`, `cancelar` |
| BR-033 | Tolerancia de llegada | «Tienes 15 minutos de tolerancia desde la hora de inicio; después, el espacio se libera y se registra la inasistencia.» | `confirmacion` → spec 005 |
| BR-035 | Declarados frente a asistentes en salas en grupo | — | `crearReserva` (`personas`); registro de asistentes en spec 005 |
| BR-055 | Correos en cola, sin envío | «El envío de correos aún no está activo en la plataforma: guarda este código o consúltalo en Mis reservas.» | `correoEstado` |

## Dependencias con otros módulos

- **Entrada al formulario y recomendaciones:** [001-unified-availability](../001-unified-availability/spec.md) envuelve `openDrawer`, `crearReserva`, `putItem`, `confirmacion` y `syncTimes`. Sin aceptar las recomendaciones no se confirma (001/FR-017).
- **Campo de perfil dinámico:** [015-unified-profile](../015-unified-profile/spec.md) envuelve `openDrawer`, `validar`, `putItem` y `crearReserva` (BR-012, BR-059).
- **Aprobación:** [004-approval-workflow](../004-approval-workflow/spec.md) consume el estado `pendiente` (BR-031).
- **Ingreso, salida e inasistencias:** [005-checkin-attendance](../005-checkin-attendance/spec.md) usa el código y el QR y registra `checkin.asistentes` (BR-033, BR-034).
- **Encuesta al terminar:** [013-reservation-experience-survey](../013-reservation-experience-survey/spec.md) (BR-037).
- **Disponibilidad y catálogo:** [002-catalog-availability](../002-catalog-availability/spec.md) aporta `stBase`, `rangeFree` y los valores administrables.
- El orden de carga de los envoltorios importa (R-05): `base.js` → `modulos.js` → `unificado.js` → `fin-reserva.js` → `perfil-encuesta.js`.

## Fuera de alcance

- Búsqueda, selección del recurso y recomendaciones previas → spec 001 (BR-021 es 001/FR-017).
- Aprobación y rechazo de solicitudes → spec 004 (BR-031).
- Ingreso, salida, inasistencias y registro de asistentes al llegar → spec 005 (BR-033, BR-034).
- Campo dinámico de perfil y su sincronización → spec 015 (BR-012, BR-059).
- Validación y autorización en el servidor → spec 023 (SEC-01, SEC-02, TD-006, R-01).
- Encuesta de experiencia al terminar la reserva → spec 013 (BR-037).
- Cancelación y gestión por el personal CRAI, indicadores y exportación → specs 007 y 008.
- **Modificar** una reserva existente: no está implementado (ver «Preguntas abiertas»). Reservas recurrentes: spec 019.

## Supuestos

- **A1.** `patchItem` y `putItem` dependen de que `update` **fusione** los mapas anidados (comportamiento de `fusionar` en `runtime-local.js` y del entorno de artefactos). Si la persistencia de producción no fusiona, hay que reescribir ambas funciones.
- **A2.** El límite de cancelación se mide contra la hora de **inicio** de la reserva en la hora local del navegador; no hay reloj de servidor.
- **A3.** `esGrupal` (`modulos.js`) identifica las salas en grupo por el nombre de la categoría (`/grupal|en grupo/i`), no por un atributo del catálogo: renombrar la categoría rompe el indicador de declarados frente a asistentes.
- **A4.** El código de reserva no se verifica contra colisiones: se asume suficiente la aleatoriedad de 5 caracteres por usuario y fecha.

## Preguntas abiertas de esta spec

1. **PENDIENTE (sin Q asignada):** S00 §5 y §7 dicen que el usuario «puede modificar o cancelar desde Mis reservas hasta 30 minutos antes»; el prototipo solo permite **cancelar**. ¿Se requiere modificar (reprogramar) una reserva?
2. **PENDIENTE (sin Q asignada):** S00 §7 dice que si se pide más duración de la permitida «se recorta y se avisa», mientras que PDR-005, las reglas de interfaz y `validar` exigen informar sin ajustar en silencio. Confirmar cuál queda.
3. **PENDIENTE (sin Q asignada):** el mensaje de BR-016 dice «Esta sala tiene capacidad para N personas» también en computadores y cubículos (capacidad 1), donde queda «para 1 personas». ¿Se corrige el texto, sabiendo que es parte del contrato de equivalencia?
4. **PENDIENTE (sin Q asignada):** el código de reserva no se comprueba contra colisiones antes de escribirlo (A4). ¿Se exige un consecutivo o una verificación en el servidor?
5. Validación en el servidor: SEC-02, R-01 y TD-006 siguen abiertos (spec 023, bloqueada por ADR-006).
6. Q-010: si las inasistencias pasan a liberarse automáticamente, cambia lo que ocupa una reserva no usada.
