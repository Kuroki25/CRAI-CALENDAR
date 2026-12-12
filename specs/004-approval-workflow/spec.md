# Spec 004 · Aprobación de solicitudes de reserva

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en la base del prototipo (`base.js`), presente en plataforma, demo y paquete. Funcionalidad responsable: F-03 |
| Verificación | **Ningún AC con evidencia conservada.** F-03 figura «Reportada» en [../../docs/product/project-status.md](../../docs/product/project-status.md); el escenario de regresión 6 está PENDING |
| Aprobación | PDR-006 (APPROVED, 2026-12-03) define **qué** recursos requieren aprobación. El recorrido del personal (pestaña, acciones, motivo de rechazo) no tiene aprobación formal registrada: **PENDING** |
| Fuente | `references/source-documents/00-contexto-completo-2026-12-03.md` (S00 §6 Roles, §7 Validaciones y Ciclo de una reserva, §8 Catálogo); `01-crai-reserva-plataforma.txt` (S01 §7, §10, §12, §16, §23); `05-unificacion-consulta-disponibilidad.txt` (S05 §7); PDR-006; BR-031 |
| Código | `references/original-prototype/prototipo-unificado/js/base.js`: `ESTADOS`, `TABS`, `bSolicitudes`, `aprobar`, `rechazar`, `restate`, `release`, `claim`, `patchItem`, `audit`, `confirmDlg`, `stBase`, `confirmacion`, `renderMis` |
| Reglas de negocio | [../../docs/product/business-rules.md](../../docs/product/business-rules.md) (BR-031 es la regla central) |

## Principio

**Los espacios que el CRAI debe autorizar se solicitan, no se confirman**: la franja queda retenida como pendiente hasta que una persona del equipo aprueba o rechaza, y el usuario ve siempre en qué estado está su solicitud (S00 §7; PDR-006).

## Problema

Dos de los nueve tipos de espacio no se pueden entregar por autoservicio: la **Sala de capacitaciones** (`c-sala-cap`, 1 recurso, hasta 30 días de anticipación) y la **Sala Digicampus** (`c-digicampus`, 2 recursos, 14 días) se usan para actividades que el CRAI necesita revisar antes (PDR-006; BR-031; catálogo, campo `requiereAprobacion`). Los otros 7 tipos (63 recursos en total, 60 sin aprobación) se confirman de inmediato.

El riesgo que resuelve BR-031 es la **doble solicitud sobre la misma franja**: si la reserva pendiente dejara el horario libre, dos personas podrían solicitar la misma sala a la misma hora y el CRAI tendría que rechazar a una después de haberla hecho esperar. Por eso la solicitud **toma la franja** (`claim` con estado `pendiente`) y los demás usuarios la ven como «Pendiente de aprobación», sin poder seleccionarla. Al rechazar, la franja se libera de inmediato (`release`).

## Flujo

### Estados (subconjunto del ciclo de vida de BR-031)

```mermaid
stateDiagram-v2
  [*] --> pendiente: recurso con requiereAprobacion<br/>claim(franjas, 'pendiente')
  pendiente --> confirmada: aprobar (superadmin o admin)<br/>restate(franjas, 'reservado')
  pendiente --> rechazada: rechazar con motivo<br/>release(franjas)
  pendiente --> cancelada: usuario (≥ 30 min antes, BR-032)<br/>o personal (cancelarStaff) → release
  confirmada --> [*]: sigue el ciclo de BR-031 (en_curso, finalizada…)
```

### Recorrido del personal

```mermaid
flowchart LR
  U[Usuario: «Enviar solicitud»] --> P[(reservas/uid<br/>estado pendiente)]
  P --> B["#snav · «Solicitudes pendientes»<br/>con contador .badge"]
  B --> T[Tabla bSolicitudes:<br/>código, recurso, fecha, solicitante,<br/>personas, motivo]
  T -->|Aprobar| A[restate 'reservado' + estado confirmada<br/>+ historial + auditoría]
  T -->|Rechazar| R[Diálogo #dlg con motivo →<br/>release + estado rechazada<br/>+ historial + auditoría]
  A --> M[Mis reservas: Confirmada + QR]
  R --> M2[Mis reservas: Rechazada + motivo]
```

## Requisitos funcionales

Todos con estado IMPLEMENTED (prototipo), salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | Un recurso con `requiereAprobacion` crea la reserva en estado `pendiente`; los demás, en `confirmada`. No hay un segundo formulario ni un proceso aparte para solicitar | PDR-006, BR-031 | `crearReserva` (`r.requiereAprobacion?'pendiente':'confirmada'`) |
| FR-002 | La aprobación se anuncia **antes** de reservar: menú «Reservar espacio» («· con aprobación»), tarjeta de piso («Con aprobación»), fila de resultados («Requiere aprobación»), ficha («Requiere autorización del personal CRAI») y formulario («Este recurso requiere aprobación del personal CRAI», botón «Enviar solicitud») | S05 §7 («indicación de aprobación previa»); S01 §10; Implementación (ficha) | `catInfo`, `.tag-ap`, `ficha`, `openDrawer` (`#dmsg`, `#rgo`) |
| FR-003 | La solicitud usa el mismo código `CR-AAMMDD-XXXXX` y abre su historial con la entrada «Solicitud recibida» | BR-030, BR-031 | `crearReserva` (`historial`) |
| FR-004 | Las franjas de la solicitud se reservan con `claim(..., 'pendiente')`; para los demás usuarios figuran como «Pendiente de aprobación» (amarillo `--pend` + texto + `aria-label`), no son seleccionables y un segundo intento recibe «Otra persona acaba de reservar ese horario. Elige otra franja.» | BR-031, BR-003, BR-006; S01 §7 | `claim`, `stBase` (`pendiente→pend`), `renderGrid`, `estadoRango` |
| FR-005 | La confirmación al usuario se titula «Solicitud recibida», **no** genera QR y dice «El personal CRAI revisará tu solicitud. Verás el cambio de estado en Mis reservas.» | S00 §5; Implementación | `confirmacion` |
| FR-006 | Una solicitud pendiente cuenta como reserva activa para los máximos por día y por semana del tipo de usuario | BR-017 | `ACTIVAS`, `validar` |
| FR-007 | La pestaña «Solicitudes pendientes» (`solicitudes`) solo existe para los roles superadministrador y administrador CRAI, y su entrada en `#snav` muestra el número de solicitudes pendientes en una `.badge` | S01 §12; [../../docs/architecture/current-architecture.md](../../docs/architecture/current-architecture.md) | `TABS` (`AD`), `renderSideNav` |
| FR-008 | La tabla lista código, recurso, fecha y hora, solicitante (nombre, tipo de usuario y programa o dependencia), personas, motivo y los campos adicionales del grupo o la categoría, ordenada por fecha y hora ascendente. Sin solicitudes: «No hay solicitudes pendientes.» | S01 §12; Implementación | `bSolicitudes`, `allItems` |
| FR-009 | «Aprobar» pasa las franjas a `reservado`, la reserva a `confirmada`, agrega la entrada de historial «Reserva aprobada», registra «Aprobó reserva» en la auditoría y avisa «Reserva CR-… aprobada.» No pide confirmación | S01 §23.7 | `aprobar` (`restate`, `patchItem`, `audit`, `toast`) |
| FR-010 | «Rechazar» abre un diálogo que advierte «Se liberará la franja de … el …» y pide «Motivo del rechazo (lo verá el usuario)»; al confirmar libera las franjas (`release`), pasa la reserva a `rechazada` con `motivoRechazo`, agrega «Reserva rechazada» al historial, registra «Rechazó reserva» con el motivo en la auditoría y avisa «Solicitud CR-… rechazada.» | S01 §23.7 | `rechazar`, `confirmDlg` (`#cdTxt`) |
| FR-011 | El motivo de rechazo **no se exige**: el diálogo acepta el campo vacío y guarda `motivoRechazo:''`. Obligatoriedad: **PENDIENTE (sin Q asignada)** | Implementación (`confirmDlg` devuelve `''` con el texto vacío) | `confirmDlg`, `rechazar` |
| FR-012 | En «Mis reservas» la solicitud aparece con el estado «Pendiente de aprobación»; al aprobarse pasa a «Confirmada» con QR y al rechazarse a «Rechazada» con el motivo visible junto al estado | S00 §5; Implementación | `renderMis`, `ESTADOS`, `.st-pendiente`, `.st-rechazada` |
| FR-013 | Una solicitud pendiente se puede cancelar: el usuario hasta `cancelacionMinAntes` (30) minutos antes y el personal desde «Reservas y asistencia»; en los dos casos la franja se libera y queda historial («Cancelada por el usuario» o «Cancelada por el CRAI») | BR-032 | `renderMis` (`puede`), `cancelar`, `accionesReserva`, `cancelarStaff` |
| FR-014 | Aprobación y rechazo quedan en la auditoría del día (`auditoria/{fecha}`) con fecha y hora, uid, rol, acción y detalle | S01 §12; Implementación | `audit` |
| FR-015 | Desde «Calendario de reservas» el personal abre la franja pendiente y ve su detalle (`detalleStaff`); allí **no** están Aprobar ni Rechazar, solo «Cancelar» y «Novedad». Aprobar y rechazar existen únicamente en «Solicitudes pendientes» | Implementación | `renderGrid(staff)`, `detalleStaff`, `accionesReserva` |
| FR-016 | No se envía ni se simula ningún correo al recibir, aprobar o rechazar una solicitud. Hoy el código **no encola** nada para estos tres eventos, aunque S01 §16 los enumera y BR-055 prevé la cola con estado `no_configurado` | S01 §16, BR-055 | `correoEstado`; ausencia de llamadas a la cola en `aprobar` y `rechazar` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Privacidad: los datos del solicitante (nombre, identificación, correo, programa) solo se ven en Administración; la vista pública muestra «Pendiente de aprobación» sin identidad (BR-008, Ley 1581) | IMPLEMENTED. No verificado |
| NFR-002 | El estado nunca se comunica solo con color: `.st-pendiente` y `.st-rechazada` llevan texto, la leyenda incluye «Pendiente de aprobación» y cada celda tiene `aria-label` con «pendiente de aprobación» | IMPLEMENTED |
| NFR-003 | Aprobar y rechazar deben validarse en el servidor: hoy el rol y la pestaña se deciden en el cliente y el usuario puede escribir su propio estado (SEC-02, SEC-04) | PENDING. Ver [../../docs/engineering/security.md](../../docs/engineering/security.md) |
| NFR-004 | Toda escritura sobre la ocupación pasa por `withLease`/`opOcup` (ADR-003), también al aprobar (`restate`) y al rechazar (`release`) | IMPLEMENTED |
| NFR-005 | Doble acción: al pulsar Aprobar o Rechazar el botón se deshabilita y solo se reactiva si la operación falla | IMPLEMENTED. No verificado |
| NFR-006 | Accesibilidad WCAG 2.1 AA del diálogo de rechazo (`<dialog id="dlg">`): nombre accesible y devolución del foco al botón de origen | PENDING (sin auditoría) |
| NFR-007 | La aprobación no modifica la base para agregar funcionalidad: vive en `base.js`, que ya es la base (ADR-005). Ningún módulo la envuelve hoy | IMPLEMENTED |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-031 | Capacitaciones y Digicampus quedan `pendiente` hasta la aprobación; mientras tanto la franja figura como pendiente para los demás | `crearReserva`, `claim`, `stBase`, `aprobar`, `rechazar` |
| BR-003 | Prioridad de estados de franja: `pend` por debajo de `res` y por encima de `na` | `PRI`, `stCell` |
| BR-005 | La ocupación vive en `ocupacion/{recursoId}__{fecha}` | `opOcup`, `restate`, `release` |
| BR-006 | *Lease* y verificación al tomar franjas; mensaje de conflicto | `withLease`, `claim` |
| BR-008 | La vista pública no muestra quién solicitó | `renderGrid`, resultados del flujo unificado |
| BR-014 | Anticipación = mínimo entre la del recurso (30 días en `c-sala-cap`, 14 en `c-digicampus`) y la del tipo de usuario | `validar` |
| BR-017 | Las pendientes cuentan en los máximos por día y por semana | `ACTIVAS`, `validar` |
| BR-030 | Código `CR-AAMMDD-XXXXX` también para las solicitudes | `crearReserva` |
| BR-032 | Cancelación del usuario hasta 30 min antes, también en estado `pendiente` | `renderMis`, `cancelar` |
| BR-055 | Los correos quedan en cola con estado; nada se marca como enviado | `correoEstado`, `cfg().correo.estado` |

## Dependencias con otros módulos

- **Creación de la reserva y validaciones BR-010…BR-021:** spec `003-reservation-booking` (por redactar). Esta spec empieza cuando `crearReserva` ya decidió el estado.
- **Catálogo:** el campo `requiereAprobacion` de cada recurso se administra en spec `007-administration-catalog` (por redactar); el valor vigente está en BR-031.
- **Auditoría como capacidad** (pestaña `auditoria`, retención de 31 días): spec `007-administration-catalog` (por redactar). Aquí solo se exige escribir la entrada.
- **Correos e integraciones:** spec `020-institutional-integrations` (por redactar); Q-007.
- **Etiquetas de aprobación en la búsqueda:** spec [001-unified-availability](../001-unified-availability/spec.md), FR-004, FR-008 y FR-021.
- **Ciclo posterior** (ingreso con QR, salida, inasistencias): F-04; `ocupación` compartida en [../../docs/architecture/shared-state.md](../../docs/architecture/shared-state.md).

## Fuera de alcance

- La creación de la reserva y sus validaciones (spec 003).
- El envío real de correos y cualquier integración institucional (spec 020).
- La administración del catálogo donde se marca `requiereAprobacion` (spec 007).
- La auditoría como capacidad: consulta, filtros y retención (spec 007).
- Eventos con cupos y listas de espera (S01 §14, §16): no existen en el prototipo.
- Aprobación en varios niveles, delegación o asignación de solicitudes a una persona concreta: no están pedidas en ninguna fuente.

## Supuestos

- **A1.** La columna «Aprobación» de BR-031 es el reflejo del campo `requiereAprobacion` por **recurso**, no por categoría: cualquier recurso podría exigirla si se marca en su ficha. Hoy solo lo están los 3 recursos de `c-sala-cap` y `c-digicampus`.
- **A2.** Los roles que aprueban son los del grupo `AD` de `TABS` (superadministrador y administrador CRAI). El personal de atención no aprueba, en coherencia con S01 §12 y S00 §6.
- **A3.** El motivo de rechazo es texto libre; se guarda en `motivoRechazo`, campo que `cancelarStaff` reutiliza para las cancelaciones del personal. Al usuario se le muestra sin etiqueta, junto a la insignia de estado.
- **A4.** Una solicitud aprobada sigue el ciclo normal de una reserva confirmada: tolerancia, ingreso y, si no se presenta, inasistencia (BR-033, BR-034).

## Preguntas abiertas de esta spec

- **PENDIENTE (sin Q asignada):** no hay plazo de respuesta para una solicitud, ni recordatorio al personal, ni vencimiento. Una solicitud cuya fecha ya pasó permanece en `pendiente` indefinidamente y mantiene la franja tomada: `procesarInasistencias` solo recorre reservas en estado `confirmada`.
- **PENDIENTE (sin Q asignada):** ¿el motivo de rechazo debe ser obligatorio? Hoy se acepta vacío (FR-011).
- **PENDIENTE (sin Q asignada):** ¿cómo se avisa al usuario dentro de la plataforma cuando su solicitud cambia de estado? Hoy solo lo ve si entra a «Mis reservas» (BR-036 cubre únicamente el aviso de fin de reserva).
- **Q-007:** sin SMTP o Microsoft Graph institucional no hay aviso de solicitud recibida, aprobada ni rechazada (FR-016).
- Aprobación formal del recorrido del personal por parte del CRAI (cabecera, fila «Aprobación»).
