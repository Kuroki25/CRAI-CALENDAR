# Spec 007 · Administración del catálogo, las políticas y los roles

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en el prototipo (F-08 en [../../docs/product/project-status.md](../../docs/product/project-status.md)) |
| Verificación | **Reportada, sin evidencia conservada.** Ningún AC está `VERIFIED`; ver [acceptance-criteria.md](acceptance-criteria.md) |
| Aprobación | F-08 figura como aprobada en `project-status.md`; sin acta propia de esta spec |
| Fuente | `references/source-documents/01-crai-reserva-plataforma.txt` (S01) §9, §10, §11, §12, §15, §16, §17, §19, §23; `00-contexto-completo-2026-12-03.md` (S00) §2, §6, §8; PDR-009 |
| Código | `references/original-prototype/prototipo-unificado/js/base.js` (bloque «administración», líneas 491 a 770) |
| Roles y pestañas | [../../docs/architecture/current-architecture.md](../../docs/architecture/current-architecture.md#roles-y-pestañas) · [../../docs/design/user-flows.md](../../docs/design/user-flows.md#pantallas-de-administración-y-acceso-por-rol) |

## Principio

**El CRAI administra la plataforma sin programar**: espacios, catálogo, formularios, políticas, roles y configuración son datos editables desde el panel, y todo cambio queda registrado (S01 §17: «El sistema debe ser administrable sin conocimientos de programación»; `01-…` §17 es el objetivo institucional citado en [../../docs/product/business-context.md](../../docs/product/business-context.md)).

## Problema

S01 §17 exige que no haya «categorías o recursos escritos directamente en el código» y que una sala nueva en un cuarto piso se pueda crear y habilitar de inmediato. Sin un panel propio, cada piso, tipo de espacio, límite por tipo de usuario o campo de formulario nuevo exigiría tocar el código, lo que contradice el objetivo de que la plataforma «crezca con el CRAI».

No hubo cambio de comportamiento: esta capacidad existe desde la primera versión del prototipo, así que no hay AS-IS distinto. Lo que **sí** queda abierto es la frontera de seguridad: el rol se decide en el cliente (SEC-04) y el registro de auditoría es editable por los administradores.

## Flujo

```mermaid
flowchart TB
  A[#admin] --> R{rol: dueño del artefacto,<br/>roles/uid o atención}
  R -->|no es personal| M[Mensaje: pide un rol al superadministrador]
  R -->|personal| T[TABS filtradas por rol]
  T --> SN[Barra lateral: grupos Reservas<br/>y Experiencia del usuario]
  SN --> H[Encabezado y texto guía de la pestaña]
  H --> B[Cuerpo de la pestaña]
  B --> F[Diálogo de formulario openForm]
  F -->|guardar| DB[(Colección del catálogo o cfg/general)]
  DB --> AU[auditoria/fecha: t, uid, rol, accion, detalle]
  DB -. onSnapshot .-> PUB[Interfaz pública: filtros,<br/>grilla, formulario de reserva]
```

Ciclo de vida de un registro de catálogo (mismo patrón en las seis colecciones administrables):

```mermaid
stateDiagram-v2
  [*] --> activo: Crear (activo true, eliminado false)
  activo --> inactivo: Desactivar (activo false)
  inactivo --> activo: Activar
  activo --> eliminado: Eliminar (eliminado true, activo false, eliminadoEn)
  inactivo --> eliminado: Eliminar
  eliminado --> [*]: Nunca se borra el histórico
```

## Requisitos funcionales

Todos con estado IMPLEMENTED en el prototipo, salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | Panel privado en `#admin` con barra lateral agrupada en «Reservas» y «Experiencia del usuario». Quien no es personal ve «Esta sección es para el equipo CRAI…»; un rol sin pestañas ve «Tu rol aún no tiene secciones asignadas.» | S01 §12 | `renderShell`, `renderSideNav`, `isStaff` |
| FR-002 | Las pestañas del módulo de reservas y sus roles son las de la tabla «Pestañas» de abajo. Se filtran por rol en cada render y la pestaña activa se conserva si el rol la permite | S01 §12; S00 §6 | `TABS`, `renderSideNav` |
| FR-003 | Cada pestaña abre con su título y un texto guía que explica el efecto de lo que se edita | Implementación | `renderAdminTools` |
| FR-004 | «Espacios, puestos y equipos»: alta y edición de recursos con código, nombre, categoría, ubicación, capacidad, estado, descripción, características, equipamiento, apertura, cierre, días, duración mínima y máxima, anticipación, responsable, marca, modelo, serie, fotografía, reglas de uso, «Requiere aprobación del personal CRAI» y «Visible para reservas». Filtro por categoría general | S01 §9, §15, §17 | `CRUD.recursos`, `formCRUD`, `bRecursos` |
| FR-005 | El estado del recurso es `activo` («Disponible para reserva»), `mantenimiento` («En mantenimiento») o `fuera_servicio` («Fuera de servicio»). Un recurso que no está `activo` no se puede reservar (BR-007) | S01 §15 | `CRUD.recursos`, `stBase` |
| FR-006 | Al guardar un recurso se rechaza el código repetido («Ya existe un recurso con ese código.») y la duración mínima mayor que la máxima | Implementación | `CRUD.recursos.check` |
| FR-007 | Un recurso o una categoría creados y activos aparecen en la interfaz pública sin cambiar código: todas las vistas leen el catálogo por suscripción (`C()` descarta los eliminados, `act()` los inactivos) | S01 §17 | `C`, `act`, `onSnapshot` del catálogo |
| FR-008 | Activar y desactivar sin perder datos; «Eliminar» es **borrado lógico** (`eliminado`, `activo`, `eliminadoEn`) con el aviso «… dejará de mostrarse. El historial y las estadísticas que lo usan se conservan.» Un recurso con reservas activas de hoy en adelante no se elimina: «Este recurso tiene reservas activas. Cancélalas o desactívalo en su lugar.» | S01 §17; Implementación | `bindCrud` |
| FR-009 | «Bloqueos y mantenimiento»: nuevo bloqueo con recurso, tipo (Mantenimiento o Bloqueo institucional), fecha, «Repetir hasta (opcional)», desde, hasta y motivo. El rango se alinea a franjas de 15 min y se escribe en `ocupacion` con el estado del tipo (BR-003, BR-005) | S01 §12, §23 escenario 4 | `nuevoBloqueo`, `claim` |
| FR-010 | Un bloqueo **no** se crea sobre reservas existentes: el conflicto se informa por día («Hay reservas el … en ese horario. Cancélalas o reprográmalas antes de bloquear.») e indica cuántos días previos sí quedaron bloqueados | S01 §23 escenario 4; BR-006 | `nuevoBloqueo`, `claim`, `Conflicto` |
| FR-011 | La lista muestra los bloqueos vigentes y «Retirar bloqueo» libera las franjas y marca el registro `activo:false` con su fecha de retiro | Implementación | `bBloqueos`, `release` |
| FR-012 | «Catálogo y formularios»: alta, edición, activación y borrado lógico de ubicaciones y pisos, categorías generales (grupos), subcategorías (tipos de espacio o recurso), características y —solo para el superadministrador— tipos de usuario y cupos | S01 §17 | `bCatalogo`, `CRUD` |
| FR-013 | Campos adicionales del formulario de reserva por categoría general y por subcategoría, editables como texto, una línea por campo: `Etiqueta \| tipo \| obligatorio u opcional \| opción 1; opción 2`, con los tipos texto, numero, area, opciones y casilla. Los del grupo y los de la categoría se suman y se guardan en `extra` de la reserva (BR-019) | S01 §9 («Campos adicionales según la categoría»), §17 | `camposToText`, `textToCampos`, `camposDe`, `campoHTML` |
| FR-014 | «Políticas de reserva»: los cupos por tipo de usuario (máximo por día, por semana y anticipación) son **valores iniciales editables** por el superadministrador (BR-017, BR-014) | PDR-009; S01 §10 | `bPoliticas`, `CRUD.tiposUsuario` |
| FR-015 | Las reglas generales de `cfg/general` se editan desde la misma pestaña: apertura, cierre, días de servicio, tolerancia de llegada (10, 15 o 20 min), límite para cancelar, tiempo mínimo entre reservas y motivos de reserva, uno por línea. Se rechaza un cierre anterior o igual a la apertura (BR-002, BR-019, BR-032, BR-033) | S00 §8; S01 §10, §11 | `bPoliticas`, `saveCfg` |
| FR-016 | «Usuarios y roles»: el superadministrador busca a una persona en el directorio del entorno y le asigna `admin`, `atencion`, `responsable` o `analista` en `roles/{uid}`; también retira el rol. El dueño del artefacto es `superadmin`; un editor sin registro actúa como `atencion`; quien no edita es `usuario` | S00 §6; S01 §12 | `bUsuarios`, `rol`, `ROLN` |
| FR-017 | La misma pestaña lista a quienes han reservado con nombre, identificación, tipo, programa, reservas, inasistencias y porcentaje de cumplimiento | S01 §11 («Historial de cumplimiento») | `bUsuarios` |
| FR-018 | «Configuración»: carga del logotipo oficial suministrado por Comunicaciones UAO (`logoAssetId`), que se pinta en la cabecera. La plataforma no genera versiones propias del logotipo | S00 §3; S01 §17 | `bConfig`, `saveCfg`, `paintLogo` |
| FR-019 | «Configuración» muestra el estado **real** del correo (`correo.estado`, hoy `no_configurado`) y las integraciones no conectadas con lo que falta para cada una. No se simula ningún envío (BR-055) | S01 §16, §18 | `bConfig`, `correoEstado` |
| FR-020 | «Retirar recursos de demostración» elimina lógicamente los recursos marcados `demo` y conserva los que tienen reservas activas, informando cuántos | PDR-003 | `bConfig` (`#rmDemo`) |
| FR-021 | Cada acción administrativa escribe una entrada `{t, uid, rol, accion, detalle}` en `auditoria/{fecha}`: creó, editó, activó, desactivó y eliminó registros de catálogo; creó y retiró bloqueos; editó políticas generales; asignó y quitó roles; cargó el logotipo; retiró datos de demostración (además de las acciones sobre reservas, specs 004 y 005, y la exportación, spec 008) | S01 §19 | `audit`, llamadas en `bindCrud`, `formCRUD`, `nuevoBloqueo`, `bBloqueos`, `bPoliticas`, `bUsuarios`, `bConfig` |
| FR-022 | «Auditoría» lista las entradas de los últimos 31 documentos de fecha con actividad, de la más reciente a la más antigua, con hora, rol, acción y detalle (hasta 400 filas) | S01 §19 | `init` (`limit(31)`), `bAuditoria` |

### Pestañas del módulo de reservas y roles

Tomadas de `TABS` (`base.js`, línea 493) con `ALL=['superadmin','admin','atencion']`, `AD=['superadmin','admin']` y `SA=['superadmin']`. Las pestañas del módulo de experiencia las agregan otros módulos y pertenecen a las specs 009 a 014; la lista completa está en [current-architecture.md](../../docs/architecture/current-architecture.md#roles-y-pestañas).

| Pestaña (`id`) | Roles | Spec responsable |
|---|---|---|
| Resumen general (`resumen`) | superadmin, admin | [008-reservation-analytics](../008-reservation-analytics/spec.md) |
| Calendario de reservas (`calendario`) | superadmin, admin, atencion | [002-catalog-availability](../002-catalog-availability/spec.md) |
| Solicitudes pendientes (`solicitudes`) | superadmin, admin | [004-approval-workflow](../004-approval-workflow/spec.md) |
| Reservas y asistencia (`reservas`) | superadmin, admin, atencion | [005-checkin-attendance](../005-checkin-attendance/spec.md) |
| Espacios, puestos y equipos (`recursos`) | superadmin, admin | **esta spec** (FR-004…FR-008) |
| Bloqueos y mantenimiento (`bloqueos`) | superadmin, admin | **esta spec** (FR-009…FR-011) |
| Catálogo y formularios (`catalogo`) | superadmin, admin | **esta spec** (FR-012, FR-013) |
| Políticas de reserva (`politicas`) | superadmin | **esta spec** (FR-014, FR-015) |
| Usuarios y roles (`usuarios`) | superadmin | **esta spec** (FR-016, FR-017) |
| Configuración (`configuracion`) | superadmin | **esta spec** (FR-018…FR-020) |
| Auditoría (`auditoria`) | superadmin | **esta spec** (FR-021, FR-022) |

Los roles `responsable` y `analista` existen en `rol()` y en las pestañas de experiencia, pero **ninguna** pestaña del módulo de reservas los incluye. En el esquema SQL preparado, el enum `rol_app` de `crai_reserva_schema.sql` tiene solo cuatro valores (`superadmin`, `admin`, `atencion`, `usuario`); `crai_experiencia_schema.sql` agrega `responsable` y `analista` con `ALTER TYPE … ADD VALUE IF NOT EXISTS`. Es decir: los seis roles solo existen en la base si se ejecutan **los dos** archivos, y ninguno se ha ejecutado (F-24). La afirmación de [data-model.md](../../docs/architecture/data-model.md) y de [security.md](../../docs/engineering/security.md) de que «el enum `rol_app` del SQL no incluye `responsable` ni `analista`» es imprecisa y debe corregirse en esos documentos.

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | **El rol se decide en el cliente** (`rol()` en `base.js`: dueño del artefacto, `roles/{uid}` o `atencion`). Filtrar pestañas no es un control de acceso: la protección efectiva son las reglas del runtime (`admin` = editores). Es el hallazgo **SEC-04** | IMPLEMENTED (cliente), NOT VERIFIED. Autorización por rol en el servidor: REQUIRED → [023-server-side-validation](../023-server-side-validation/spec.md) |
| NFR-002 | El registro de auditoría es **editable por los administradores** (`auditoria`: lectura y escritura `admin`): **no es inmutable** y no tiene política de retención; la vista lee solo 31 documentos de fecha | IMPLEMENTED, no inmutable. Registro inmutable con usuario, fecha, IP y acción: REQUIRED para producción ([security.md](../../docs/engineering/security.md)) |
| NFR-003 | Los catálogos son datos administrables, no código. Excepción heredada: los catálogos de perfil (programas, facultades, dependencias) viven en el código (TD-001, ADR-009) | IMPLEMENTED con la excepción → [021-catalog-single-source](../021-catalog-single-source/spec.md) |
| NFR-004 | Nada se borra físicamente: el borrado lógico conserva el histórico y las estadísticas que citan el registro | IMPLEMENTED |
| NFR-005 | Toda interpolación de datos del catálogo en las tablas y los formularios del panel pasa por `esc()`. Sin CSP (SEC-05) | IMPLEMENTED parcial, NOT VERIFIED |
| NFR-006 | Los datos personales de quienes reservan solo se ven dentro del panel, nunca en vistas públicas (BR-008, Ley 1581) | IMPLEMENTED |
| NFR-007 | Accesibilidad WCAG 2.1 AA: etiqueta visible en cada campo, errores con `role="alert"` en el diálogo, formularios en `<dialog>` | IMPLEMENTED. Auditoría automática y devolución del foco: PENDING |
| NFR-008 | Ninguna integración se declara activa sin credenciales, API y autorización: la pestaña muestra su estado real | IMPLEMENTED |
| NFR-009 | El panel se usa en escritorio (1366 × 900) y en celular sin desplazamiento horizontal | No verificado para `#admin` |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-002 | Horario general y días de servicio configurables; cada recurso puede tener los propios | FR-015 (`cfg/general`), FR-004 (`aperturaMin`, `cierreMin`, `dias` del recurso) |
| BR-003, BR-005 | Prioridad de estados de franja y ocupación en `ocupacion/{recursoId}__{fecha}` | FR-009 (el bloqueo escribe `mantenimiento` o `bloqueado`) |
| BR-006 | *Lease* y verificación de franjas antes de escribir | FR-010 (el bloqueo usa `claim`) |
| BR-007 | Un recurso en mantenimiento o en estado distinto de `activo` no se reserva | FR-005 |
| BR-014, BR-017 | Anticipación y máximos por día y por semana del tipo de usuario | FR-014 |
| BR-019 | Motivo obligatorio del catálogo `cfg.motivos` y campos adicionales por grupo | FR-013, FR-015 |
| BR-032, BR-033 | Límite para cancelar y tolerancia de llegada configurables | FR-015 |
| BR-055 | Los correos quedan en cola; no se marcan enviados sin SMTP institucional | FR-019 |
| BR-008 | La vista pública no muestra quién reservó | NFR-006 |

## Dependencias con otros módulos

- **Lectura del catálogo:** todas las vistas públicas y el formulario de reserva dependen de estas colecciones (specs 002 y 003). Un cambio de catálogo se propaga por `onSnapshot` sin recargar.
- **`claim` y `release`** de la base: compartidos con la reserva (spec 003) y con el bloqueo (FR-009, FR-011). No se duplica la lógica de disponibilidad.
- **`TABS` y `renderSideNav`** los extienden `modulos.js`, `fin-reserva.js` y `perfil-encuesta.js` con las pestañas de experiencia (`'exp'`) y `modulos.js` agrega las etiquetas `responsable` y `analista` a `ROLN`. El orden de carga importa (R-05).
- **Registro `CRUD` reutilizado:** `modulos.js` le agrega `CRUD.programas` y pinta su tabla con `crudTable` y `bindCrud` dentro de la pestaña «Usuarios y caracterización» (spec 009). Las facultades, en cambio, siguen en el código (`FACS`): TD-001.
- **`audit`** la usan también las aprobaciones (spec 004), el ingreso y las inasistencias (spec 005) y la exportación (spec 008).
- **`paintLogo`** depende de `cfg.logoAssetId` (FR-018) y lo envuelve `unificado.js`.

## Fuera de alcance

- Qué **es** el catálogo y cómo se calcula la disponibilidad: [002-catalog-availability](../002-catalog-availability/spec.md). La 002 define el modelo; esta 007 define cómo se edita.
- Administración de encuestas, servicios evaluables, casos, planes e informes: [009-survey-engine](../009-survey-engine/spec.md), [010-cases-pqrsf](../010-cases-pqrsf/spec.md), [011-action-plans](../011-action-plans/spec.md), [012-experience-reports](../012-experience-reports/spec.md).
- Resumen de reservas y exportación: [008-reservation-analytics](../008-reservation-analytics/spec.md). Aprobaciones: [004-approval-workflow](../004-approval-workflow/spec.md). Ingreso, salida e inasistencias: [005-checkin-attendance](../005-checkin-attendance/spec.md). Códigos de barras y mantenimiento de computadores: [006-computers-maintenance](../006-computers-maintenance/spec.md).
- Catálogos de perfil que hoy viven en el código: [015-unified-profile](../015-unified-profile/spec.md) y [021-catalog-single-source](../021-catalog-single-source/spec.md).
- Autorización y validación en el servidor: [023-server-side-validation](../023-server-side-validation/spec.md).
- De S01 §17 **no** están implementadas las reservas recurrentes ni las plantillas de correo editables (S01 §16): quedan en [019-events-inventory-recurring](../019-events-inventory-recurring/spec.md) y [020-institutional-integrations](../020-institutional-integrations/spec.md).

## Supuestos

- **A1.** «Categoría general» en la interfaz es la colección `grupos` y «subcategoría», la colección `categorias`. El vocabulario del panel usa esos dos nombres, no «grupo».
- **A2.** El identificador de un campo adicional se deriva de su etiqueta (`slug(label)`). Cambiar la etiqueta cambia el identificador, así que las reservas anteriores conservan la clave antigua en `extra`. Es reversible y no se corrige en esta spec.
- **A3.** El límite de 62 días del campo «Repetir hasta» de un bloqueo es un tope defensivo del código, no una política del CRAI.
- **A4.** Los festivos y los cierres no se modelan (BR-002, Q-025): hoy un cierre institucional se representa como un bloqueo por recurso.

## Preguntas abiertas de esta spec

- Q-025: calendario de festivos y cierres; mientras no exista, un cierre general exige un bloqueo por cada recurso (A4).
- Q-007 y SEC-04: autorización por rol en el servidor, condición para que el panel sea un control real (NFR-001).
- Q-019: los datos personales que hoy ve «Usuarios y roles» en la versión publicada son de personas reales (SEC-06).
- Q-023: el editor de encuestas de administración no maneja la estructura por secciones (afecta a la spec 009, no a esta).
- **PENDIENTE (sin Q asignada):** ¿qué retención y qué inmutabilidad se exigen al registro de auditoría en producción, y qué acciones deben quedar registradas además de las actuales? (NFR-002).
- **PENDIENTE (sin Q asignada):** los roles `responsable` y `analista` no tienen ninguna pestaña del módulo de reservas. ¿Es lo que el CRAI espera, o deben ver «Calendario de reservas» o «Resumen general»?
- **PENDIENTE (sin Q asignada):** al cambiar la etiqueta de un campo adicional cambia su identificador (A2). ¿Se acepta, o el campo debe conservar un identificador estable?
