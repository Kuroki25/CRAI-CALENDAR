# Spec 020 · Integraciones institucionales: SSO UAO, PostgreSQL y envío de correo

| Campo | Valor |
|---|---|
| Estado de la spec | **BLOCKED**. Depende de Q-007 (TI UAO) y de ADR-006 (PENDING) |
| Implementación | **Esquemas y worker escritos, no ejecutados.** Ninguna integración está conectada |
| Verificación | **Ninguna.** Es UNKNOWN si los esquemas compilan en el PostgreSQL de la UAO; es UNKNOWN si el worker entrega correos |
| Aprobación | No hay. Requiere autorización institucional de TI UAO y un ADR de stack aprobado |
| Fuente | S01 §16 y §18; S02 §9 y §16; S00 §9 y §12; SQL (`despliegue/`); ADR-003, ADR-006, ADR-008 |
| Código | `references/original-prototype/paquete-CRAI-Reserva-UAO/despliegue/` (`crai_reserva_schema.sql`, `crai_experiencia_schema.sql`, `crai_evaluaciones_reserva.sql`, `crai_notificaciones_worker.js`); `js/base.js` (`user.id()`), `js/modulos.js` (`xMail`, `xbCorreo`) |
| Funcionalidad | F-24 de [../../docs/product/project-status.md](../../docs/product/project-status.md) |

## Principio

**Ninguna integración se declara funcionando sin credenciales, API y autorización institucional probadas** (S01 §18). Mientras falten, la plataforma dice la verdad sobre su estado y no simula el envío de correos (S01 §16, S02 §9).

## Problema

Hoy existen cuatro piezas preparadas y **ninguna activa**:

- **Autenticación.** La versión publicada usa la cuenta Claude del entorno (`S.realUid = await user.id()`, `base.js` línea 80) y el paquete local no tiene autenticación. No hay SSO UAO: su protocolo es desconocido (Q-007).
- **Persistencia.** Los tres esquemas SQL están escritos y nunca ejecutados. Sus políticas RLS llaman a `auth.uid()`, convención de Supabase, no de un PostgreSQL cualquiera (ADR-006). Además les falta parte del modelo que el prototipo ya usa (ver FR-011).
- **Correo.** Las notificaciones se encolan con `xMail` en `cola/{uid}` y se listan en el panel `xbCorreo`, siempre como «En cola (SMTP no configurado)». `cfg/experiencia.correoEstado` vale `no_configurado` (BR-055).
- **Alojamiento.** No definido; lo define TI (Q-007, S00 §12).

Consecuencia (**R-02**): la plataforma publicada no es infraestructura institucional —el acceso depende de cuentas Claude y del entorno de artefactos— y **no debe presentarse como producción**.

Lo que la ausencia de estas integraciones impide hoy:

| Impedimento | Riesgo o pregunta | Spec responsable |
|---|---|---|
| Avisos y encuesta solo con la página abierta | R-03 | [013-reservation-experience-survey](../013-reservation-experience-survey/spec.md) |
| Notificación de casos, asignación y escalamiento | BR-054, Q-011 | [010-cases-pqrsf](../010-cases-pqrsf/spec.md) |
| Notificación de aprobación o rechazo | — | [004-approval-workflow](../004-approval-workflow/spec.md) |
| Liberación automática de inasistencias | BR-034, Q-010 | [005-checkin-attendance](../005-checkin-attendance/spec.md) |

## Flujo

```mermaid
flowchart TB
  subgraph HOY["Hoy · nada sale del navegador"]
    A1[Navegador] --> A2["claude.use('db'/'user') · ADR-003"]
    A2 --> A3[(Base del entorno de artefactos<br/>o localStorage)]
    A2 --> A4["cola/{uid} · xMail"]
    A4 --> A5["xbCorreo: «En cola (SMTP no configurado)»<br/>correoEstado = no_configurado · BR-055"]
    A5 -.->|no hay envío| A6((Sin correo))
  end
  subgraph OBJETIVO["Objetivo · requiere Q-007 y ADR-006"]
    B1[Navegador] --> B2[SSO UAO · protocolo desconocido]
    B2 --> B3[API / RPC con validación en el servidor<br/>spec 023]
    B3 --> B4[(PostgreSQL institucional<br/>EXCLUDE USING gist · RLS)]
    B4 --> B5[cola_correos]
    B5 --> B6[Worker Node 18+ · pg · nodemailer<br/>SKIP LOCKED]
    B6 --> B7((SMTP o Microsoft Graph<br/>autorizado por TI))
  end
  HOY -.->|migración por pasos, sin elegir stack| OBJETIVO
```

## Requisitos funcionales

Son **requisitos para producción**. Estados: `REQUIRED` (exigido por una fuente) y `PROPOSED` (propuesta sin aprobación). **Ninguno está IMPLEMENTED.**

| ID | Requisito | Estado | Fuente | Código o insumo |
|---|---|---|---|---|
| FR-001 | El ingreso se hace con el inicio de sesión institucional UAO; la plataforma no administra contraseñas propias | REQUIRED | S01 §18, S00 §12 | — |
| FR-002 | Protocolo, atributos y proveedor del SSO los define TI. Hasta conocerlos no se escribe el adaptador ni se supone ninguno | REQUIRED | Q-007 | — |
| FR-003 | La identidad del SSO sustituye `user.id()` del entorno y el modo sin autenticación del paquete local; `perfiles.id` se enlaza con el identificador institucional | REQUIRED | S00 §9, Implementación | `base.js` línea 80; `runtime-local.js` |
| FR-004 | Las políticas RLS y `es_personal()` se adaptan a la identidad de la autenticación elegida: hoy llaman a `auth.uid()`, que solo existe en la convención de Supabase | REQUIRED | ADR-006, SQL | `crai_reserva_schema.sql`, `crai_experiencia_schema.sql` |
| FR-005 | La autorización del servidor cubre todos los roles de la plataforma. El enum `rol_app` del esquema base trae `superadmin`, `admin`, `atencion` y `usuario`; `responsable` y `analista` solo se agregan en el segundo esquema con `ALTER TYPE … ADD VALUE`, por lo que el orden de ejecución es obligatorio y no es reversible | REQUIRED | [../../docs/engineering/security.md](../../docs/engineering/security.md) | `crai_experiencia_schema.sql` líneas 7-8 |
| FR-006 | El seguimiento de un caso sin SSO se resuelve con enlace de token con vencimiento (`tokens_seguimiento`), no con datos personales en la URL | PROPOSED | S02 §8 | `crai_experiencia_schema.sql` |
| FR-007 | Ejecutar los tres esquemas en orden (`crai_reserva_schema.sql` → `crai_experiencia_schema.sql` → `crai_evaluaciones_reserva.sql`) sobre PostgreSQL con las extensiones `btree_gist` y `pgcrypto` | REQUIRED | SQL, S02 §16 | `despliegue/` |
| FR-008 | La no superposición la impone el motor: `EXCLUDE USING gist (recurso_id WITH =, periodo WITH &&)` en `reservas` (estados vigentes) y en `bloqueos`, más el trigger `verificar_cruce_bloqueo` entre ambas tablas | REQUIRED | BR-006, ADR-004 | `crai_reserva_schema.sql` |
| FR-009 | El radicado consecutivo se genera en el servidor (`contadores_radicado`, `siguiente_radicado()`), no en el cliente | REQUIRED | SEC-03 | `crai_experiencia_schema.sql` |
| FR-010 | Una sola evaluación por reserva, validada en el servidor: `UNIQUE reserva_codigo`, trigger `validar_evaluacion_reserva` (dueño, estado y fin de la reserva, horas tomadas del servidor) y `REVOKE UPDATE, DELETE` | REQUIRED | BR-037 | `crai_evaluaciones_reserva.sql` |
| FR-011 | Completar el esquema con lo que el prototipo ya usa y el SQL no modela: `recomendaciones` aceptadas con su versión (hoy solo cabría en `reservas.datos_extra`), el campo de perfil dinámico por tipo de usuario (`tipoVisitante` y el campo elegido), los catálogos de perfil administrables, el avance y la reanudación de la encuesta por secciones, los asistentes de salas en grupo y el código de barras de los computadores | REQUIRED | [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md#brechas-entre-los-documentos-y-el-esquema-sql), BR-021, BR-040, BR-059, ADR-011 | — |
| FR-012 | La migración del catálogo conserva los ID actuales (`c-sala-grupal`, `r-pc-01`…) porque las encuestas, las evaluaciones y los informes los referencian | REQUIRED | [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md) | `datos/catalogo.json` |
| FR-013 | Las funciones programadas del SQL quedan comentadas: activar `procesar_inasistencias()` exige decidir Q-010 y activar `generar_alertas_vencimiento()` exige los plazos de Q-011. No se activan por iniciativa técnica | REQUIRED | BR-034, BR-054 | `crai_reserva_schema.sql`, `crai_experiencia_schema.sql` |
| FR-014 | La disponibilidad pública se expone por la vista `disponibilidad_publica`, sin identidad de quien reservó | REQUIRED | BR-008 | `crai_reserva_schema.sql` |
| FR-015 | Todo correo pasa por la cola y lo envía un servicio de servidor. El cliente nunca envía correo | REQUIRED | ADR-008, S02 §9 | `xMail`, `cola_correos` |
| FR-016 | Desplegar el worker (`Node 18+`, `pg`, `nodemailer`): toma lotes con `FOR UPDATE … SKIP LOCKED`, reintenta hasta `MAX_INTENTOS`, registra el error y marca `enviado` solo cuando el servidor SMTP acepta el mensaje | REQUIRED | SQL, S02 §9 | `crai_notificaciones_worker.js` |
| FR-017 | La configuración del worker vive en variables de entorno, **documentadas sin valor** y guardadas en el gestor de secretos institucional: `DATABASE_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `APP_URL`, `MAX_INTENTOS`. Ninguna dirección, host ni credencial queda escrita en el código ni en esta spec | REQUIRED | [../../docs/engineering/security.md](../../docs/engineering/security.md), `.claude/rules/security.md` | `crai_notificaciones_worker.js` |
| FR-018 | Alternativa sin SMTP: Microsoft Graph `sendMail` con aplicación registrada y permiso aprobado por TI. La elección entre SMTP y Graph es de TI, no de esta spec | REQUIRED | Q-007, S01 §16 | `crai_notificaciones_worker.js` (encabezado) |
| FR-019 | Mientras no exista servicio de correo autorizado, `correoEstado` permanece en `no_configurado`, la interfaz lo declara y **nada se marca como enviado** | REQUIRED | BR-055, S01 §16 | `xbCorreo`, `cfg/experiencia` |
| FR-020 | `plantillas_correo` debe tener una plantilla aprobada por cada `evento` que la plataforma encola, porque `cola_correos.evento` es llave foránea. El prototipo encola 19 eventos distintos (`nueva_solicitud`, `mantenimiento`, `confirmacion_usuario`, `usuario_agrega`, `revision`, `estado`, `estado_crai`, `asignacion`, `asignacion_crai`, `respuesta`, `escalamiento`, `escalamiento_crai`, `escalamiento_usuario`, `resuelto`, `resuelto_crai`, `cierre`, `alerta_vencimiento`, `alerta_superior`, `alerta_crai`) y el worker documenta cuatro plantillas, de las que solo tres coinciden (`nueva_solicitud`, `usuario_agrega`, `alerta_vencimiento`); la cuarta, `actualizacion_caso`, solo la usa el trigger del SQL | REQUIRED | Implementación (`modulos.js`), S01 §16 | `modulos.js` líneas 184-186, 267-270, 582-604, 718 |
| FR-021 | Buzón del CRAI, correo de soporte, URL pública y niveles de escalamiento siguen siendo datos administrables (hoy `cfg/experiencia`; en el SQL, `parametros` y `niveles_escalamiento`), no constantes de código | REQUIRED | S01 §17, BR-054 | `xbCorreo` |
| FR-022 | Alojamiento, dominio, TLS, respaldos y operación los define TI. Hasta entonces, la versión publicada se rotula como prototipo y no se presenta como producción (R-02) | REQUIRED | Q-007, S00 §12 | — |
| FR-023 | Los datos operativos de la versión publicada (reservas, perfiles, respuestas y casos) **no se migran por defecto**: son datos de prueba de personas reales (SEC-06, R-06) y su destino es una decisión del CRAI y de Jurídica bajo la Ley 1581 de 2012 (Q-019). Los datos de la demo no se migran nunca | REQUIRED | Q-019, SEC-06, S00 §11 | [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md) |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Ningún secreto en el repositorio: variables de entorno sin valor y gestor de secretos institucional | Diseño del worker listo; gestor REQUIRED |
| NFR-002 | Toda escritura se valida en el servidor y dentro de la misma transacción (ver spec 023) | REQUIRED, no implementado |
| NFR-003 | RLS activa en `reservas`, `perfiles`, `casos` y `respuestas`; los eventos internos de un caso nunca se exponen al usuario | Escrito, **no ejecutado** |
| NFR-004 | Un correo no se envía dos veces aunque corran varios workers (`SKIP LOCKED` + estado) | Escrito, **no probado** |
| NFR-005 | Honestidad de estado: ninguna vista afirma que una integración funciona sin prueba | IMPLEMENTED en el prototipo (`xbCorreo`), no verificado |
| NFR-006 | Consultas parametrizadas en el worker (`pg` con parámetros); revisar cada interpolación antes de operar | Escrito, pendiente de revisión |
| NFR-007 | Equivalencia funcional al migrar: mismos mensajes de validación, mismos indicadores y mismos formatos de código (`CR-…`, `CRAI-AAAA-NNNNN`, `fr-<código>`) | REQUIRED |
| NFR-008 | Política de retención y borrado de datos personales, con aviso de privacidad institucional | PROPOSED |
| NFR-009 | Registro de auditoría inmutable en el servidor (hoy el documento diario es editable por el personal) | REQUIRED |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-006 | Ninguna reserva vigente se cruza con otra del mismo recurso | FR-008 (restricción de exclusión y trigger) |
| BR-008 | La vista pública no revela quién reservó | FR-014 (vista `disponibilidad_publica`), NFR-003 |
| BR-021 | La aceptación de recomendaciones se guarda con su versión | FR-011 |
| BR-034 | La inasistencia se procesa hoy de forma manual; la automatización está PENDING | FR-013 |
| BR-036, BR-037 | Aviso de fin de reserva y evaluación única por reserva | FR-010; el aviso fuera del navegador depende de FR-015 |
| BR-040 | Código de barras por computador | FR-011 |
| BR-054 | Escalamiento en tres niveles, sin plazos inventados | FR-013, FR-021 |
| BR-055 | Los correos quedan en cola y no se marcan enviados sin SMTP institucional | FR-019 |
| BR-059 | Perfil único con un campo según el tipo de usuario | FR-011 |

## Dependencias con otros módulos

- **ADR-003:** la frontera `claude.use('db'|'user'|'assets'|'downloads')` es el punto por donde entra la persistencia institucional sin rehacer la interfaz. Cambiarla no da seguridad por sí sola.
- **ADR-004:** el modelo de ocupación en franjas de 15 min con *lease* se reemplaza por `periodo tstzrange`; la disponibilidad pasa a calcularse desde rangos (afecta a [002-catalog-availability](../002-catalog-availability/spec.md) y [003-reservation-booking](../003-reservation-booking/spec.md)).
- **Specs que se desbloquean:** 004, 005, 010 y 013 (tabla del problema).
- **Specs previas requeridas:** [022-regression-suite](../022-regression-suite/spec.md) como línea base de comportamiento y [021-catalog-single-source](../021-catalog-single-source/spec.md) antes de migrar catálogos.

## Fuera de alcance

- **La elección del stack: es ADR-006 y está PENDING.** Esta spec **no elige stack, no recomienda proveedor y no supone Supabase**; solo enumera los insumos y los criterios que ADR-006 ya lista ([../../docs/architecture/technical-decisions.md](../../docs/architecture/technical-decisions.md#adr-006--stack-de-producción-pending)).
- Validación y autorización de reglas de negocio en el servidor → [023-server-side-validation](../023-server-side-validation/spec.md).
- Única fuente de verdad de catálogos → [021-catalog-single-source](../021-catalog-single-source/spec.md).
- El paquete descargable y sus esquemas como entregable → [016-offline-package](../016-offline-package/spec.md).
- Las integraciones futuras de S01 §18 que nadie ha priorizado (Google Calendar, control de acceso, aforo, directorio institucional) salvo lo indicado en FR-006.

## Supuestos

- **A1.** Los tres esquemas se ejecutan en el orden declarado: es la única lectura compatible con sus llaves foráneas y con el `ALTER TYPE` del enum `rol_app`.
- **A2.** El SQL y el worker se tratan como **requisito de producción documentado**, no como entregable verificado: cualquier cifra de rendimiento o compatibilidad sería invención.
- **A3.** Mientras no exista SSO, el paquete local sigue sin autenticación y rotulado como prototipo (spec 016).

## Preguntas abiertas de esta spec

- **Q-007** (prioridad A): SMTP o Microsoft Graph, protocolo del SSO, PostgreSQL y alojamiento. Bloquea toda la spec.
- **Q-019** (prioridad A): destino de los datos personales de la versión publicada. Es un bloqueo de **cumplimiento**, no técnico.
- **ADR-006** (PENDING): sin stack aprobado no hay implementación posible.
- **Q-010** y **Q-011**: habilitan FR-013. **Q-020**: condiciona FR-011 y FR-012.
- **PENDIENTE (sin Q asignada):** quién ejecuta y valida los esquemas en un PostgreSQL de la UAO y en qué entorno de pruebas. Hoy nadie los ha ejecutado y `es_personal()` (`LANGUAGE sql`, con `auth.uid()`) no se crearía en un PostgreSQL sin esquema `auth`.
- **PENDIENTE (sin Q asignada):** catálogo completo de eventos de correo y aprobación de sus plantillas por el CRAI (FR-020).
- **PENDIENTE (sin Q asignada):** política de retención y borrado de datos personales (NFR-008).
- **PENDIENTE (sin Q asignada):** si el seguimiento de casos por token (FR-006) sigue vigente cuando exista SSO.
- **PENDIENTE (sin Q asignada):** buzón de servicio institucional que firmará los correos y validez del valor precargado en la tabla `parametros` del SQL.
