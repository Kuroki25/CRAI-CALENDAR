# Spec 010 · Casos del usuario: quejas, reclamos, sugerencias, felicitaciones, información e inconvenientes

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** (Q-011, Q-015) |
| Implementación | IMPLEMENTED en el prototipo (F-11 de [../../docs/product/project-status.md](../../docs/product/project-status.md)) |
| Verificación | Solo «Servicio relacionado» está VERIFIED (prototipo): t5, t6 y t7 (2026-12-04). Lo demás, sin evidencia conservada |
| Aprobación | **PENDING**: plazos por nivel (Q-011) y nomenclatura «PQRSF» (Q-015). El envío real de correo no está autorizado ni configurado |
| Fuente | `references/source-documents/02-estadisticas-experiencia-usuario.txt` (S02) §7 (formulario y radicado), §8 (estados, gestión, seguimiento y escalamiento) y §9 (notificaciones) |
| Código | `references/original-prototype/prototipo-unificado/js/modulos.js`: `xCasoForm`, `xCrearCaso`, `xRadicado`, `xCasoUpd`, `xTimeline`, `xMisCasos`, `xDetUsuario`, `xbCasos`, `xDetStaff`, `xBindStaff`, `xVence`, `xMail`, `xbCorreo` |
| Esquema preparado | `references/original-prototype/paquete-CRAI-Reserva-UAO/despliegue/crai_experiencia_schema.sql` (no ejecutado) |

## Principio

**Una sola solicitud, un solo radicado y una sola conversación:** el usuario cuenta una vez lo que pasó, recibe un número de radicado y sigue hablando dentro del mismo caso hasta que se cierra; nunca empieza de cero (S02 §8, BR-053).

## Problema

- El CRAI recibe quejas, reclamos, sugerencias, felicitaciones, solicitudes de información y reportes de inconvenientes por canales dispersos, sin radicado, sin estado visible para el usuario y sin trazabilidad de quién responde (S02 §1, objetivos 6 a 9).
- S02 §7 llama al módulo «PQRSF», pero los tipos pedidos y los implementados son **seis** y **no incluyen «petición»** como tipo propio. La nomenclatura está pendiente de decisión (BR-050, **Q-015**); esta spec no crea un tipo que no exista en el código.
- S02 §8 exige tiempos objetivo configurables y alertas al vencer, y prohíbe inventar plazos legales. Hoy los tres niveles existen **sin correo y sin horas** (`cfg/experiencia.niveles`), de modo que ningún caso vence y ninguna alerta se dispara (**Q-011**).
- S02 §9 exige envío real por SMTP y prohíbe simularlo. Sin credenciales institucionales, todo queda en cola (BR-055, ADR-008).

## Flujo

```mermaid
flowchart LR
  E[#experiencia · «Cuéntanos cómo podemos mejorar»] --> F[#solicitud · formulario]
  ENC[Encuesta con pregunta abreCaso = sí] -->|prefill| F
  MANT[Mis reservas · «Reportar falla del equipo»<br/>spec 006] -->|prefill tipo mantenimiento| F
  F --> R[xRadicado: contadores/casos-AAAA con lease]
  R --> C[(casos/uid · estado recibido · nivel 1)]
  C --> Q[(cola/uid · estado en_cola)]
  C --> MS[#mis-solicitudes y #caso-radicado:<br/>línea de tiempo, responder, revisión, calificar]
  C --> AD[Administración › Quejas y solicitudes:<br/>estado, responsable, respuesta, nota interna,<br/>escalar, solución, cierre]
  AD --> I[(casosInternos/radicado:<br/>responsable, notas, alertas)]
  AD --> Q
```

```mermaid
stateDiagram-v2
  [*] --> recibido: xCrearCaso
  recibido --> en_gestion: responder al usuario
  recibido --> asignado: asignar responsable
  asignado --> en_gestion: responder al usuario
  en_gestion --> requiere_info: «Solicitar información adicional»
  requiere_info --> pendiente_revision: el usuario responde
  pendiente_revision --> en_gestion: responder al usuario
  en_gestion --> escalado: escalar a nivel 2 o 3
  escalado --> en_solucion: cambio manual de estado
  en_solucion --> resuelto: «Registrar solución»
  resuelto --> cerrado: «Cerrar caso»
  resuelto --> pendiente_revision: el usuario solicita revisión
  cerrado --> [*]
```

> Los nueve estados de `CASO_EST` son los de BR-052. El selector `#xsE` permite cualquier estado salvo `resuelto` y `cerrado`, que exigen pasar por «Registrar solución» o «Cerrar caso»; el diagrama muestra las transiciones que la interfaz produce hoy.

## Requisitos funcionales

Todos IMPLEMENTED en el prototipo, salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | La experiencia del usuario tiene una entrada única: `#experiencia` con «Cuéntanos cómo podemos mejorar» y «Mis solicitudes y seguimiento», y los enlaces «Tu experiencia» y «Mis solicitudes» en la barra | S02 §7, §8 | `xShell`, `xIsRoute`, `items` en `renderNav` (`base.js`) |
| FR-002 | `#solicitud` presenta «Cuéntanos cómo podemos mejorar.» con los campos pedidos: nombre, correo, tipo de usuario, servicio relacionado, tipo de solicitud, fecha del acontecimiento (opcional), descripción, adjunto (opcional), autorización de tratamiento de datos y autorización de respuesta | S02 §7 | `xCasoForm` (`#xcf`) |
| FR-003 | Los tipos de solicitud son los **seis** de `CASO_TIPOS`: queja, reclamo, sugerencia, felicitación, solicitud de información y reporte de inconveniente. **No existe «petición»**. El módulo de equipos agrega un séptimo valor, `mantenimiento` («Solicitud de mantenimiento»), para el reporte de fallas | BR-050; S02 §7 | `CASO_TIPOS`; `CASO_TIPOS.mantenimiento` |
| FR-004 | El usuario elige identificarse («Sí, quiero recibir respuesta») o no («Prefiero no identificarme»). Al no identificarse se ocultan los campos `.xid` y se muestra el aviso de que no se registrarán nombre ni correo y el caso quedará asociado a su sesión | S02 §7; BR-008 | `anon()`, `#xanon`, `.xid` |
| FR-005 | «Servicio relacionado» es obligatorio y se arma con las `servCategorias` activas y sus `servicios` activos, en el orden del catálogo: son las listas vigentes decididas en PDR-010, no listas escritas en el código | PDR-010 | `#xcS` en `xCasoForm`, `act('servCategorias')`, `act('servicios')` |
| FR-006 | Validaciones con mensajes propios: nombre con 3 caracteres o más, correo con formato válido, autorización de datos obligatoria (las tres solo si se identifica), servicio y tipo obligatorios, descripción de 15 caracteres o más, fecha del acontecimiento no futura y acceso con permiso de escritura | Implementación; S02 §7 | `onsubmit` de `#xcf`, `#xce` |
| FR-007 | El adjunto admite PDF, JPG o PNG hasta 5 MB y se sube por la capa de datos; sin permiso de adjuntos se explica cómo seguir sin él | S02 §7; ADR-003 | `xAdjuntar`, `XFILE_OK`, `S.assets.upload` |
| FR-008 | El radicado es `CRAI-AAAA-NNNNN`, consecutivo por año sobre `contadores/casos-AAAA` tomado con *lease* para evitar duplicados | BR-051; S02 §7 | `xRadicado`, `withLease` (`base.js`) |
| FR-009 | Al enviar se guarda el caso en `casos/{uid}` con estado `recibido`, `nivel: 1`, fechas `creado`, `actualizado` y `nivelDesde`, y una primera entrada de línea de tiempo del autor «sistema»: «Caso recibido. Estado: Recibido.» | S02 §7 (pasos 1 a 6); BR-052 | `xCrearCaso`, `xUpsert` |
| FR-010 | La confirmación en pantalla muestra el número de radicado, el tipo y el estado «Recibido», y dice con claridad que el envío automático de correos no está activo y que la notificación quedó en la cola | BR-055; S02 §7 (paso 8) | bloque `.okbox` de `xCasoForm` |
| FR-011 | Un caso anónimo **no guarda nombre, correo, programa ni facultad**, no registra autorizaciones y nunca recibe correo; las vistas del personal lo muestran como «Anónimo» | Ley 1581; S02 §7; BR-008 | `xCrearCaso` (`anonimo`), `xUserMail`, `xbCasos`, `xDetStaff` |
| FR-012 | El caso recorre los nueve estados de `CASO_EST`. `resuelto` y `cerrado` no se asignan desde el selector de estado: exigen «Registrar solución» o «Cerrar caso» para dejar constancia | BR-052; S02 §8 | `CASO_EST`, `chipC`, `#xsE`, `#xsEg` |
| FR-013 | **Responder a un caso no crea un caso nuevo**: el usuario escribe en «Agregar información o responder» del mismo radicado y el mensaje entra en la misma línea de tiempo. Si el caso estaba en «Requiere información del usuario», su respuesta lo devuelve a «Pendiente de revisión» | BR-053; S02 §8 | `#xur` en `xDetUsuario`, `xCasoUpd` |
| FR-014 | Cada actualización queda en una línea de tiempo ordenada por fecha, con autor «Tú»/«Usuario», «Equipo CRAI» o «Sistema». Las **notas internas** se guardan en `casosInternos/{radicado}` y solo se muestran en la vista del personal, rotuladas «Nota interna (no visible para el usuario)» | S02 §8 | `xTimeline`, `xCasoUpd` (`interno`), `#xsN` |
| FR-015 | `#mis-solicitudes` lista los casos propios con radicado, tipo, servicio, estado, última actualización y marca «Nuevo» cuando hay novedad sin leer; al abrir uno se muestran estado, fechas, nivel de atención, descripción y línea de tiempo | S02 §8 | `xMisCasos`, `xDetUsuario`, `nuevoUsuario` |
| FR-016 | El usuario puede **solicitar revisión o escalamiento** cuando el caso está resuelto o cerrado, o cuando venció su tiempo objetivo. La solicitud exige un motivo y devuelve el caso a «Pendiente de revisión» | S02 §8 | `#xurRev`, `xVencido`, `solicitudRevision` |
| FR-017 | Con el caso resuelto, el usuario califica la solución en la escala de 1 a 5 (`CSAT5`); la calificación queda en `satisfaccionCierre` y en la línea de tiempo | Implementación; S02 §8 | `#xusat`, `CSAT5` |
| FR-018 | `#caso-<radicado>` abre la conversación: para el dueño, en «Mis solicitudes»; para el personal, en Administración › Quejas y solicitudes. El enlace se construye con `urlPublica` y, si no está configurada, se indica dónde configurarla | Implementación; S02 §8 | `xRoute`, `xLink`, `S.x.caseOpen` |
| FR-019 | Administración › «Quejas y solicitudes» (`xcasos`) está disponible para superadmin, admin y responsable. El **responsable solo ve los casos que tiene asignados** y se le avisa en pantalla | S02 §8 | `TABS`, `XR`, `xbCasos` |
| FR-020 | La lista del personal muestra radicado, tipo, servicio, solicitante, estado, nivel, responsable, fecha de recepción y vencimiento, y permite buscar por radicado, nombre o texto y filtrar por tipo, servicio, estado (incluido «Abiertos»), rango de fechas y «Solo vencidos» | S02 §8 | `xbCasos`, filtros `S.x.cf` en `xTools` |
| FR-021 | Acciones del personal sobre un caso: actualizar estado, asignar responsable (pasa a «Asignado a responsable»), responder al usuario con adjunto y con la opción «Solicitar información adicional», guardar nota interna, escalar, registrar solución y cerrar con justificación | S02 §8 | `xDetStaff`, `xBindStaff` |
| FR-022 | Escalamiento en los **tres niveles** configurables (Personal CRAI, Coordinación CRAI y Dependencia institucional): solo hacia un nivel superior, con motivo de 5 caracteres o más; el caso pasa a «Escalado», sube de `nivel` y reinicia `nivelDesde`. Los niveles sin correo se marcan «(sin correo configurado)» | BR-054; S02 §8 | `#xsL`, `#xsLg`, `xcfg().niveles` |
| FR-023 | El tiempo objetivo depende de las `horas` del nivel y **no tiene valor predeterminado**: sin horas, el caso figura «Sin tiempo objetivo» y nunca vence. Con horas, vence a `nivelDesde + horas` y se marca «Vencido». Los plazos institucionales están PENDING (Q-011) | BR-054; S02 §8 | `xVence`, `xVencido` |
| FR-024 | «Correo y escalamiento» (`xcorreo`) muestra buzón, soporte, URL pública, los tres niveles con correo y horas, los casos vencidos y el botón «Generar alertas al responsable y al nivel superior»; la alerta se registra una sola vez por nivel en `casosInternos` | S02 §8 | `xbCorreo`, `#xal`, `int.alertas` |
| FR-025 | Toda notificación se **encola** en `cola/{uid}` con destinatario, asunto, cuerpo, evento, radicado, fecha y `estado: 'en_cola'`. Eventos existentes: `nueva_solicitud`, `mantenimiento`, `confirmacion_usuario`, `usuario_agrega`, `revision`, `estado`, `estado_crai`, `asignacion`, `asignacion_crai`, `respuesta`, `escalamiento`, `escalamiento_crai`, `escalamiento_usuario`, `resuelto`, `resuelto_crai`, `cierre`, `alerta_vencimiento`, `alerta_superior`, `alerta_crai`. **Nunca se envía correo desde el cliente** | BR-055; ADR-008; S02 §9 | `xMail`, `xbCorreo` |
| FR-026 | La cola se ve completa en Administración (fecha, evento, destinatario, asunto con el cuerpo desplegable y estado). Mientras `correoEstado` no sea `activo`, el estado se muestra «En cola (SMTP no configurado)» y **nada se marca como enviado** | BR-055; S02 §9 | `xbCorreo`, `cfg/experiencia.correoEstado` |
| FR-027 | El usuario recibe correo solo si **no es anónimo, dejó correo y autorizó la respuesta**; si no autorizó, la vista del personal lo advierte y la respuesta se entrega en la plataforma | Ley 1581; S02 §9 | `xUserMail`, `xDetStaff` |
| FR-028 | El buzón del CRAI, el correo de soporte, la URL pública y el nombre, correo y horas de cada nivel se editan en «Correo y escalamiento» (solo superadmin y admin) y viven en `cfg/experiencia`, **no en el código** | S02 §9 | `#xcfE`, `openForm`, `cfg/experiencia` |
| FR-029 | Un caso puede nacer de una encuesta: si una pregunta con `abreCaso` se responde «Sí», al terminar se ofrece el formulario precargado con el servicio, el texto de las respuestas abiertas, el tipo «Queja» y `origen:{encuestaId, respuestaId}`, que luego se ve como «Origen» en la vista del personal | S02 §7 | `xEncPreguntas`, `xCasoForm(pre)`, `S.x.prefill` |
| FR-030 | Cada acción del personal queda en auditoría: «Cambió estado de caso», «Asignó caso», «Respondió caso», «Escaló caso», «Resolvió caso», «Cerró caso» y «Generó alertas de vencimiento» | Implementación; S02 §8 | `audit` en `xBindStaff` y `xbCorreo` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Privacidad (Ley 1581, constitución art. 7): el caso anónimo no almacena datos personales; las notas internas nunca llegan al usuario; las vistas de indicadores no muestran datos personales | IMPLEMENTED (revisión de código). Sin evidencia automatizada |
| NFR-002 | Todo dato del caso se interpola con `esc()` antes de ir al DOM, incluidos descripción, mensajes y nombres de servicio | IMPLEMENTED |
| NFR-003 | El consecutivo de radicados no produce duplicados: *lease* de 1,2 s sobre `contadores/casos-AAAA`. **En producción debe generarse en el servidor**: `contadores: write interact` permite alterarlo (SEC-03) | IMPLEMENTED (cliente). Servidor: PENDING |
| NFR-004 | Ninguna notificación se declara enviada sin envío real; el estado del envío es visible en Administración | IMPLEMENTED |
| NFR-005 | Accesibilidad WCAG 2.1 AA: etiqueta visible en cada campo, errores agrupados con `role="alert"`, estado del caso siempre con texto (`chipC`), `aria-pressed` en la lista de casos propios | IMPLEMENTED. Auditoría automática PENDING |
| NFR-006 | Celular de 390 px: sin desplazamiento horizontal en `#solicitud`, `#mis-solicitudes` y la tabla del personal | No verificado (t5 a t7 corren en escritorio) |
| NFR-007 | Correos, URL y niveles son datos administrables (`cfg/experiencia`), no literales en el código (S02 §9) | IMPLEMENTED |
| NFR-008 | Toda validación del caso debe tener prevista su validación en el servidor (radicado, estados, autoría de los eventos, visibilidad de notas internas) | PENDING: el esquema preparado define `siguiente_radicado()`, el enum `estado_caso`, RLS y el *trigger* `encolar_notificacion_caso`, pero **no está ejecutado** |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-008 | La vista pública no revela datos de otras personas | FR-011, NFR-001 |
| BR-050 | Seis tipos de caso; «petición» no existe (Q-015) | FR-003 |
| BR-051 | Radicado `CRAI-AAAA-NNNNN` consecutivo por año con *lease* | FR-008, NFR-003 |
| BR-052 | Los nueve estados del caso | FR-009, FR-012 |
| BR-053 | Responder no crea un caso nuevo | FR-013, FR-014 |
| BR-054 | Escalamiento en tres niveles; plazos sin definir (Q-011) | FR-022, FR-023, FR-024 |
| BR-055 | Correos en cola; nada se marca enviado sin SMTP | FR-010, FR-025, FR-026, NFR-004 |
| BR-041 | El reporte de falla de un computador crea un caso | FR-003 (el mecanismo es este mismo; ver spec 006) |

## Dependencias con otros módulos

- **Datos y concurrencia:** `withLease` y `claude.use('db')` de la base (ADR-003, ADR-004); el módulo no modifica `base.js` (ADR-005).
- **Catálogos:** `servicios` y `servCategorias` (PDR-010), `tiposUsuario` y `recursos` (para el caso de mantenimiento).
- **Perfil:** `S.perfil` precarga nombre, correo y tipo de usuario (BR-059, `perfil-encuesta.js`).
- **Encuestas:** la pregunta con `abreCaso` abre el formulario precargado (FR-029).
- **Mis reservas:** «Reportar falla del equipo» entra por `xIrMantenimiento` (spec 006).
- **Adjuntos:** `S.assets.upload` y las rutas `/_blob/{id}`.

## Fuera de alcance

- Motor de encuestas, indicadores de casos (`xCasosInd`) y clasificación de respuestas abiertas → `specs/009-survey-engine/`.
- Planes de acción derivados de los hallazgos → `specs/011-action-plans/`.
- Informes y sus filtros → `specs/012-experience-reports/`.
- Códigos de barras, diagnóstico técnico y retiro del equipo por mantenimiento → [../006-computers-maintenance/spec.md](../006-computers-maintenance/spec.md) (BR-041). Aquí solo se afirma que el caso es el mismo mecanismo.
- Envío real por SMTP o Microsoft Graph, *worker* de notificaciones, SSO y enlaces de seguimiento con token → `specs/020-institutional-integrations/`.
- Plazos, responsables y procedimiento institucional de PQRS: no se definen en esta spec (Q-011).

## Supuestos

- **A1.** «Tiempo objetivo» es el nombre que la interfaz da a las `horas` del nivel; no equivale a ningún plazo legal.
- **A2.** El estado inicial de todo caso es `recibido` (S02 §7 pide «asignar un estado inicial» sin decir cuál).
- **A3.** La escala de la calificación de cierre es la misma `CSAT5` de las encuestas, para no crear una escala paralela (BR-056 define los positivos).
- **A4.** Las alertas de vencimiento son manuales en el prototipo porque no hay servicio de servidor; el esquema preparado las agenda con `pg_cron` cada 15 minutos.

## Preguntas abiertas de esta spec

- **Q-015** · Nomenclatura: ¿«PQRSF» con «petición» como tipo propio o los seis tipos actuales? Bloquea el rótulo del formulario y del panel.
- **Q-011** · Plazos y responsables por nivel. Sin horas no hay vencimientos ni alertas: FR-023 y FR-024 quedan inertes.
- **SEC-03** · El consecutivo de radicados debe generarse en el servidor antes de cualquier uso real.
- **PENDIENTE (sin Q asignada)** · ¿Un caso anónimo debe quedar **desvinculado de la cuenta** en producción (`perfil_id` nulo), o basta con no guardar nombre ni correo? Hoy el caso vive en `casos/{uid}` y el formulario lo advierte.
- **PENDIENTE (sin Q asignada)** · S02 §8 pide acceso al caso por autenticación institucional **o** enlaces con token seguro y vencimiento. El esquema prevé `tokens_seguimiento`, pero el prototipo solo usa `#caso-<radicado>` sobre la sesión del dueño: ¿se implementan los enlaces con token?
- **PENDIENTE (sin Q asignada)** · El tipo `mantenimiento` existe en el código pero **no** en el `CHECK` de `casos.tipo` del esquema SQL: ¿es un tipo de caso o un atributo del reporte de equipos?
