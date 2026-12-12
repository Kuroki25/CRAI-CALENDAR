# Spec 019 · Eventos con inscripciones, inventario de equipos y reservas recurrentes

| Campo | Valor |
|---|---|
| Estado de la spec | **PROPOSED**. Fase 3 de la especificación original; **sin implementar** (F-23 en [../../docs/product/project-status.md](../../docs/product/project-status.md)) |
| Implementación | **No.** No existe código de inscripciones, cupos, listas de espera, inventario ni recurrencia |
| Verificación | **No aplica** (no hay implementación que verificar) |
| Aprobación | **PENDING.** Depende de la priorización del CRAI: «Fase 3. Eventos, inventario y listas de espera, **si el CRAI la prioriza**» ([../../docs/product/scope.md](../../docs/product/scope.md#hoja-de-ruta-conocida)) |
| Fuente | `references/source-documents/01-crai-reserva-plataforma.txt` (S01): §5.C y §5.D (categorías), §9 (formulario por categoría), §10 (motor de reglas), §14 (eventos y actividades), §15 (equipos e inventario), §16 (notificaciones), §21 (menú administrativo), §22 fase 3, §23 escenarios 10 y 11 |
| Código | **No existe.** Piezas parciales reutilizables en `references/original-prototype/prototipo-unificado/js/base.js`: `esEquipo`, `checkIn`, `checkOut`; y en `datos/catalogo.json`: `grupos/g-equipos` (`clase:"equipo"`, inactivo) y `grupos/g-eventos` (`clase:"evento"`, activo) |

## Principio

Las tres capacidades de la fase 3 que faltan —**eventos con inscripciones y cupos**, **inventario de equipos prestables** y **reservas recurrentes**— se especifican juntas porque las tres **extienden el mismo modelo de reserva** (`recursos` + `ocupacion/{recursoId}__{fecha}` + `reservas/{uid}`), y ninguna cabe en él sin cambiarlo.

## Problema

Hoy el modelo es **una reserva = un recurso = un rango continuo de franjas de 15 minutos en una fecha = un solicitante** (BR-001, BR-005, [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md)). Las tres capacidades rompen un supuesto distinto de esa frase:

### Eventos (rompe «un solicitante»)

- Existe la **Sala de capacitaciones** (`c-sala-cap`, grupo `g-eventos`, nombre visible «Capacitaciones», 1 recurso activo, capacidad 35, aprobación previa) y existen sus campos de formulario (`grupos/g-eventos.campos`: «Nombre de la actividad», «Objetivo», «Responsable», «Necesidades logísticas», «Equipos requeridos»), aplicados por BR-019.
- **No existen inscripciones, cupos por asistente ni listas de espera.** Una reserva de la sala la hace **un responsable** que declara un número de personas (`personas`) y, al llegar, el personal registra cuántas llegaron (`checkin.asistentes`, BR-035).
- Un **evento** es otro objeto: tiene **asistentes que se inscriben uno a uno**, cada uno con su propio perfil, su confirmación y su asistencia individual. El cupo no se consume por franjas de tiempo sino **por persona**. La reserva de la sala es solo *una de las consecuencias* del evento, no el evento.
- Además, S01 §14 pide que **una actividad tenga varias sesiones** y que **una reserva de evento ocupe a la vez la sala y los equipos necesarios**: dos cosas que el modelo actual no admite (una reserva tiene un único `recursoId` y una única fecha).

### Inventario de equipos (rompe «un recurso = un espacio»)

Dato verificado en `references/original-prototype/paquete-CRAI-Reserva-UAO/datos/catalogo.json`: **el modelo de préstamo de equipos ya existe en el catálogo, pero está desactivado.**

| Elemento | Estado verificado |
|---|---|
| `grupos/g-equipos` «Equipos» | `activo: false`; `clase: "equipo"`; campos «Tiempo de utilización previsto» y «Responsable de recibirlo» (requerido) |
| `categorias/c-portatil` «Portátil» | `activo: false`, `grupoId: g-equipos` |
| `categorias/c-tv` «Televisor» | `activo: false`, `grupoId: g-equipos` |
| `categorias/c-consola` «Consola de videojuegos» | `activo: false`, `grupoId: g-equipos` |
| `categorias/c-audifonos` «Audífonos» | `activo: false`, `grupoId: g-equipos` |
| `recursos/r-por-01` «Portátil de préstamo 1» (`codigo: POR-01`) | `activo: false`, `demo: true`, `categoriaId: c-portatil`, `reglas:` «Recurso de demostración. Reemplázalo por la información real del CRAI.» |

Es **el único** recurso del grupo `g-equipos`: no hay ningún recurso en `c-tv`, `c-consola` ni `c-audifonos` (ver «Contradicciones» más abajo). `scope.md` lo deja fuera del alcance actual porque «los computadores se reservan como puestos».

Y la operación de préstamo **ya está escrita a medias**: `base.js` deriva `esEquipo(x)` de `clase === 'equipo'` del grupo y, con ese valor, `checkIn` y `checkOut` cambian los textos y los datos que piden («Registrar entrega» / «Registrar devolución», «Estado del equipo al entregarlo» / «Estado del equipo al recibirlo», mensajes «Equipo entregado» / «Equipo devuelto»), y guardan la observación en `checkin.obs` y `checkout.obs`. El panel de atención lo anuncia: «…registra entregas y devoluciones de equipos…». Eso **reduce el tamaño del trabajo**: lo que falta no es el circuito de entrega y devolución, sino el **inventario** (campos, estados propios, historial, varios equipos por reserva) y el dato real.

### Reservas recurrentes (rompe «una fecha»)

S01 §10 lista «Reservas recurrentes» como una política del motor de reglas. Hoy no hay nada: cada reserva se crea para una fecha. Una reserva que se repite (por ejemplo, una clase semanal) **choca de frente con las reglas vigentes**:

- **BR-017** (máximo de reservas activas por día y por semana del tipo de usuario): una serie de 16 ocurrencias las supera de inmediato para cualquier tipo. Cómo se cuenta una serie **no está en ninguna fuente**.
- **BR-014** (anticipación = mínimo entre la del recurso y la del tipo de usuario, hoy 7 a 30 días): la última ocurrencia de una serie semanal cae fuera de la anticipación permitida.
- **BR-004** y **BR-006**: hay que verificar que **todas** las fechas estén libres y escribirlas sin que otra reserva se cuele; hoy el *lease* cubre **un** registro `ocupacion/{recursoId}__{fecha}`.
- **BR-032** (cancelación): no está definido si se cancela la serie completa o una ocurrencia, ni qué pasa con las ocurrencias ya usadas.

## Flujo

Modelo actual y modelo propuesto. Nada de lo que está en verde existe hoy.

```mermaid
flowchart TB
  subgraph HOY["Modelo actual (IMPLEMENTED)"]
    U1[Solicitante único] --> R1[Reserva: 1 recurso · 1 fecha · 1 rango]
    R1 --> O1[("ocupacion/{recursoId}__{fecha}")]
    R1 --> A1[Personal registra llegada<br/>y cuántas personas llegaron]
  end
  subgraph PROP["Fase 3 propuesta (PROPOSED)"]
    AC[Actividad] --> SE[Sesiones: fecha, hora, sala,<br/>capacidad, facilitador, modalidad]
    SE --> IN[Inscripciones por asistente]
    IN --> CU{¿Queda cupo?}
    CU -->|Sí| CF[Inscrito · confirmación en cola]
    CU -->|No| LE[Lista de espera]
    LE -.cupo liberado.-> CF
    SE --> RS[Reserva de la sala]
    SE --> RE[Reserva de los equipos requeridos]
    RE --> EQ[Inventario: entrega y devolución]
    SER[Serie recurrente] --> OCC[Ocurrencias: una reserva por fecha]
  end
```

## Requisitos funcionales

Todos con estado **PROPOSED**: describen lo que pide la fuente original, no lo que existe.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | Módulo de **eventos y actividades** en el panel administrativo, con su propia entrada de menú, que permita crear actividades, publicar convocatorias, configurar cupos, registrar participantes, administrar listas de espera, generar formularios de inscripción, enviar confirmaciones, registrar asistencia, consultar participantes y exportar listados | S01 §14; §21 (menú administrativo, punto 7) | — |
| FR-002 | Una **actividad** puede tener **varias sesiones**. Cada sesión tiene fecha, hora, sala, capacidad, facilitador y modalidad, con sus propias inscripciones y su propia lista de asistentes | S01 §14 | — |
| FR-003 | Un **asistente** se inscribe a una sesión con su propio perfil (el perfil único de BR-059, no el del responsable de la actividad). La inscripción es un objeto distinto de la reserva: varias inscripciones por sesión, una asistencia por inscrito | S01 §14 | — |
| FR-004 | Cada sesión tiene un **cupo** configurable. Cuando el cupo se agota, las inscripciones siguientes entran en **lista de espera**. El orden de prelación de la lista está **PENDIENTE (sin Q asignada)**: ninguna fuente lo define | S01 §14; §22 fase 3 | — |
| FR-005 | Las confirmaciones de inscripción y el aviso «Lista de espera con cupo disponible» se generan como eventos de notificación y **quedan en la cola de correos** con su estado, sin simular el envío (BR-055, ADR-008) | S01 §16 | `cola/{uid}` |
| FR-006 | Una reserva de evento debe poder **ocupar a la vez la sala y los equipos requeridos**, sin generar conflictos entre ellos ni con otras reservas | S01 §14, §15 | — |
| FR-007 | Módulo de **equipos e inventario** en el panel administrativo, con su propia entrada de menú, para administrar los equipos tecnológicos | S01 §15; §21 (menú administrativo, punto 6) | — |
| FR-008 | Cada equipo tiene código de inventario, nombre, marca, modelo, número de serie (si corresponde), ubicación, estado, disponibilidad, responsable, fotografía e **historial de utilización**. `recursos` ya tiene `codigo`, `nombre`, `marca`, `modelo`, `ubicacionId`, `responsable`, `fotoAssetId` y `codigoBarras`; faltan número de serie e historial | S01 §15; `datos/catalogo.json` | `recursos` |
| FR-009 | Estados del equipo: disponible, reservado, prestado, en mantenimiento y fuera de servicio. Hoy `recursos.estado` solo distingue `activo` y `mantenimiento` (BR-007, BR-041): el conjunto de estados debe ampliarse sin romper los existentes | S01 §15 | `recursos.estado` |
| FR-010 | Registrar **entrega y devolución** con responsable, fecha y observaciones. Esta parte **ya existe de forma parcial**: `esEquipo` (derivado de `grupos.clase === 'equipo'`), `checkIn` y `checkOut` ya piden «Estado del equipo al entregarlo» y «Estado del equipo al recibirlo» y guardan `checkin.obs`, `checkout.obs`, `por` y `t` | S01 §15; Implementación | `esEquipo`, `checkIn`, `checkOut` (`base.js`) |
| FR-011 | Permitir **asociar varios equipos a una misma reserva**. Hoy una reserva tiene un único `recursoId` | S01 §15 | `reservas/{uid}` |
| FR-012 | Poner el préstamo de equipos en servicio exige **reactivar** `grupos/g-equipos` y las categorías `c-portatil`, `c-tv`, `c-consola` y `c-audifonos`, **sustituir** el recurso de demostración `r-por-01` (`POR-01`, `demo: true`) por el inventario real y **sacarlo de la lista de exclusiones** de `scope.md`. El inventario real (qué equipos, cuántos, con qué códigos) está **PENDIENTE (sin Q asignada)** | `datos/catalogo.json`; [../../docs/product/scope.md](../../docs/product/scope.md#fuera-del-alcance-actual) | `categorias`, `grupos`, `recursos` |
| FR-013 | Además del circuito de entrega y devolución, el préstamo necesita **estado del equipo al entregar y al recibir como dato estructurado** (hoy es texto libre en `obs`) y **responsable del daño o de la pérdida**. Ninguna fuente define el procedimiento ante un daño: **PENDIENTE (sin Q asignada)** | S01 §15 (campos «Estado», «Responsable»); Implementación | `checkout.obs` |
| FR-014 | El motor de reglas administrable debe incluir **«Reservas recurrentes»** como política configurable por recurso o por tipo de usuario, junto con las demás de S01 §10 (BR-014…BR-018) | S01 §10 | `cfg/general`, `tiposUsuario` |
| FR-015 | Una reserva recurrente genera **una ocurrencia por fecha**, ligadas por un identificador de serie. Antes de confirmar se verifica la disponibilidad de **todas** las fechas (BR-004) y se escribe la ocupación de todas ellas de forma que otra reserva no pueda colarse (BR-006). Si alguna fecha no está libre, se informa cuál y se ofrece una alternativa, **sin ajustar la serie en silencio** | S01 §10; BR-004, BR-006 | `withLease`, `claim` (`base.js`) |
| FR-016 | Cómo cuenta una serie frente a **BR-017** (máximo de reservas activas por día y por semana del tipo de usuario) debe decidirse antes de implementar: ¿la serie cuenta como una reserva, como N, o las series quedan reservadas a un rol o a un tipo de usuario autorizado? **PENDIENTE (sin Q asignada)** | BR-017 | `validar` (`base.js`) |
| FR-017 | Cómo cuenta una serie frente a **BR-014** (anticipación) debe decidirse antes de implementar: una serie semanal de un semestre excede la anticipación de cualquier recurso (hoy de 7 a 30 días). **PENDIENTE (sin Q asignada)** | BR-014 | `validar` (`base.js`) |
| FR-018 | La cancelación distingue **cancelar la serie completa** y **cancelar una ocurrencia**, con textos que digan cuál de las dos se está haciendo. Las ocurrencias ya finalizadas o en curso no se alteran; se conserva el histórico (borrado lógico). El plazo sigue siendo el de BR-032 aplicado a cada ocurrencia. La periodicidad admitida (semanal, quincenal, mensual, días de la semana) **PENDIENTE (sin Q asignada)** | S01 §10; BR-032 | — |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Privacidad: las listas de inscritos y de espera, y el nombre de quien tiene un equipo prestado, **no** aparecen en vistas públicas ni para otros usuarios (BR-008, Ley 1581 de 2012). La exportación de listados queda restringida al personal, con registro en auditoría | PROPOSED. Requiere revisión `security-reviewer` y una entrada en [../../docs/engineering/security.md](../../docs/engineering/security.md) |
| NFR-002 | Toda regla de cupo, de lista de espera y de verificación de la serie debe tener prevista su **validación en el servidor**: un cupo controlado solo en el cliente no protege nada | PROPOSED. Hoy ninguna regla se valida en el servidor |
| NFR-003 | Los cupos, las periodicidades, los estados de equipo y las categorías de inventario son **datos administrables**, no código (como el resto del catálogo) | PROPOSED |
| NFR-004 | Concurrencia: dos personas que se inscriben a la vez al último cupo no pueden quedar ambas inscritas. La garantía debe ser del mismo tipo que el *lease* de BR-006, no un control visual | PROPOSED |
| NFR-005 | Accesibilidad WCAG 2.1 AA y celular de 390 px sin desplazamiento horizontal, igual que el resto de la plataforma | PROPOSED |
| NFR-006 | No se declara funcionando ningún envío de correos de inscripción ni de lista de espera mientras `cfg.correo.estado` sea `no_configurado` (BR-055) | PROPOSED |
| NFR-007 | El modelo nuevo **no duplica** procesos de reserva ni tablas existentes: extiende `recursos`, `ocupacion` y `reservas`. Las colecciones nuevas se registran en [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) con sus reglas de acceso antes de crearse | PROPOSED |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica en esta spec |
|---|---|---|
| BR-004 | Disponible solo si está libre **todo** el rango | FR-006, FR-015 (y para todas las fechas de la serie) |
| BR-006 | *Lease* corto y verificación de las franjas antes de escribir | FR-015 (varias fechas), NFR-004 (cupos) |
| BR-007 | Un recurso en mantenimiento no se reserva | FR-009 (ampliar estados sin romper esta regla) |
| BR-008 | La vista pública nunca dice quién reservó | NFR-001 |
| BR-014 | Anticipación = mínimo entre recurso y tipo de usuario | FR-017 (conflicto con la serie) |
| BR-017 | Máximo de reservas activas por día y por semana | FR-016 (conflicto con la serie) |
| BR-018 | Sin cruce con otra reserva propia | FR-006 (sala y equipos a la vez), FR-011 |
| BR-019 | Motivo obligatorio y campos extra por grupo | FR-003 (el formulario de inscripción es otro objeto), FR-010 |
| BR-021 | Recomendaciones de uso obligatorias antes de confirmar | FR-015, FR-018: decidir si se aceptan una vez por serie o por ocurrencia |
| BR-030 | Código de reserva `CR-AAMMDD-XXXXX` | FR-015: la serie y cada ocurrencia necesitan su identificador; el formato de la serie no está definido |
| BR-031 | `c-sala-cap` y `c-digicampus` quedan `pendiente` hasta aprobación | FR-002: una sesión en la Sala de capacitaciones sigue pasando por [../004-approval-workflow/spec.md](../004-approval-workflow/spec.md) |
| BR-032 | Cancelación hasta 30 minutos antes | FR-018 |
| BR-035 | Personas declaradas al reservar y asistentes registrados al llegar | Contraste con FR-003: el evento registra asistencia **por inscrito**, no un número |
| BR-041 | Mantenimiento de equipos crea un caso; un equipo en mantenimiento no se reserva | FR-009, FR-013; ver [../006-computers-maintenance/spec.md](../006-computers-maintenance/spec.md) |
| BR-055 | Los correos quedan en cola con estado; no se marcan enviados sin SMTP | FR-005, NFR-006 |
| BR-059 | Perfil único sincronizado | FR-003 (el inscrito usa el mismo perfil) |

## Dependencias con otros módulos

- **Catálogo y disponibilidad** ([../002-catalog-availability/spec.md](../002-catalog-availability/spec.md)): `grupos.clase`, categorías, recursos y franjas de 15 minutos. El inventario y los eventos son extensiones de este catálogo.
- **Reserva** ([../003-reservation-booking/spec.md](../003-reservation-booking/spec.md)): `validar`, `crearReserva` y los campos por grupo. FR-011, FR-015, FR-016 y FR-017 cambian su comportamiento.
- **Aprobación** ([../004-approval-workflow/spec.md](../004-approval-workflow/spec.md)): la Sala de capacitaciones requiere aprobación previa; una sesión de actividad hereda ese circuito.
- **Ingreso y asistencia** ([../005-checkin-attendance/spec.md](../005-checkin-attendance/spec.md)): `checkIn` y `checkOut` ya implementan la entrega y la devolución de equipos (FR-010). La asistencia **por inscrito** de FR-003 es nueva.
- **Administración del catálogo** ([../007-administration-catalog/spec.md](../007-administration-catalog/spec.md)): reactivar `g-equipos` y sus categorías y crear el inventario se hace desde ahí (FR-012), sin tocar código.
- **Medición del uso** ([../008-reservation-analytics/spec.md](../008-reservation-analytics/spec.md)): las ocurrencias de una serie y los inscritos a un evento cambian cómo se cuentan las reservas y la utilización.
- **Arquitectura**: `claude.use()` (ADR-003) y extensión por envoltura sin modificar la base (ADR-005). El stack de producción sigue sin decidir (**ADR-006 pendiente**): esta spec **no** propone uno ni un modelo relacional nuevo.

## Fuera de alcance

- La **reserva simple** de un espacio: [../003-reservation-booking/spec.md](../003-reservation-booking/spec.md).
- La **aprobación** de solicitudes: [../004-approval-workflow/spec.md](../004-approval-workflow/spec.md).
- El **ingreso, la salida y las inasistencias**: [../005-checkin-attendance/spec.md](../005-checkin-attendance/spec.md).
- La **administración del catálogo, las políticas y los roles**: [../007-administration-catalog/spec.md](../007-administration-catalog/spec.md).
- El **plano interactivo** (F-22, también de la fase 3): depende de Q-002.
- La **priorización** de esta fase: no se decide aquí (`scope.md`).
- El **envío real** de correos de inscripción: depende de Q-007.

## Supuestos

- **A1.** Las tres capacidades se agrupan en una sola spec porque comparten el modelo de reservas y porque la fuente las pone en la misma fase (S01 §22). Si el CRAI prioriza solo una, esta spec se divide.
- **A2.** «Capacitaciones» (grupo `g-eventos`, `clase: "evento"`) es el punto de partida de los eventos: la sala y los campos del formulario ya existen, por lo que no se crea un tipo de espacio nuevo.
- **A3.** El inventario de equipos se modela como `recursos` de categorías del grupo `g-equipos`, reutilizando `ocupacion` y `reservas`, en lugar de crear una colección paralela. Es reversible y evita duplicar el proceso de reserva.
- **A4.** `esEquipo` seguirá derivándose de `grupos.clase === 'equipo'`, como hoy.

## Preguntas abiertas de esta spec

Ninguna `Q-xxx` existente cubre esta fase. Lo que falta, registrado como **PENDIENTE (sin Q asignada)** para que el CRAI lo asigne:

1. Priorización de la fase 3 y orden entre las tres capacidades.
2. Reglas de cupo por sesión y **prelación de la lista de espera** (FR-004).
3. ¿Hay consecuencia por inscribirse y no asistir a un evento? Ninguna fuente la menciona (hoy existe `inasistencia` para reservas, BR-034).
4. Inventario real de equipos prestables: qué equipos, cuántos, con qué códigos y duraciones (FR-012).
5. Procedimiento ante daño o pérdida de un equipo y **responsable** (FR-013).
6. Cómo cuenta una serie recurrente frente a BR-017 y BR-014 (FR-016, FR-017).
7. Periodicidades admitidas y regla de cancelación de serie frente a ocurrencia (FR-018).
8. Si las recomendaciones de uso (BR-021) se aceptan una vez por serie o en cada ocurrencia.
9. Formato del identificador de serie, frente a BR-030.
