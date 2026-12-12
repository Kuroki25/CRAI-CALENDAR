# Spec 006 · Computadores identificables y circuito de mantenimiento

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en el prototipo (F-07 en [../../docs/product/project-status.md](../../docs/product/project-status.md)) |
| Verificación | **No verificada.** F-07 figura como «Reportada»: la documentación del 2026-12-03 dice que se probó, pero no se conservó ningún script. No hay evidencia de mantenimiento ni de códigos de barras en `references/verification-evidence/` |
| Aprobación | F-07 marcada «Aprobada» en `project-status.md`, sin un PDR propio. Los 8 códigos faltan (Q-005) |
| Fuente | `references/source-documents/00-contexto-completo-2026-12-03.md` (S00) §2, §5, §7 «Computadores y mantenimiento», §8 «Computadores 1 a 40», §12; `references/original-prototype/paquete-CRAI-Reserva-UAO/datos/computadores-codigos.csv` |
| Código | `references/original-prototype/prototipo-unificado/js/modulos.js`, bloque «EQUIPOS: CÓDIGOS DE BARRAS Y SOLICITUDES DE MANTENIMIENTO» (líneas 723–841); `css/estilos.css` (`.bcwrap`) |

## Principio

**Cada computador del piso 2 es un puesto identificable uno a uno** —por número, código interno y código de barras—, de modo que una falla se reporta sobre el equipo exacto, se atiende como un caso con radicado y el equipo deja de ofrecerse mientras está en mantenimiento.

## Problema

Los 40 computadores comparten tipo, capacidad y reglas, pero son equipos físicos distintos: el que falla es uno concreto. Sin una identidad por equipo no se puede saber cuál se reportó, cuántas veces ha fallado ni si debe salir de reservas. El CRAI ya tiene su inventario rotulado con códigos de barras (S00 §8), así que la identidad del equipo en la plataforma debe ser la misma del inventario y no una numeración paralela.

Dos límites heredados, no resueltos:
- **8 de 40 equipos no tienen código de inventario** (PC-04, 11, 13, 23, 25, 28, 31 y 38). Llevan un valor provisional del tipo `CRAI-PC-04` marcado con `codigoBarrasProvisional: true` (Q-005).
- `marca` y `modelo` valen «Por definir» en los 40 equipos: es un dato que falta, no un error de documentación (`PENDIENTE (sin Q asignada)`).

## Flujo

```mermaid
flowchart TD
  U[Usuario: ficha del equipo<br/>o Mis reservas] -->|Reportar falla| SOL["#solicitud con tipo<br/>Solicitud de mantenimiento"]
  P[Personal: lee el código<br/>de barras en Reservas y asistencia] --> FO[Ficha operativa del equipo:<br/>estado · reserva vigente · fallas abiertas]
  FO --> SOL
  SOL --> EQ[Equipo por lista o por<br/>lectura del código de barras]
  EQ --> TF[Tipo de falla y causas<br/>de hardware o software]
  TF --> C[Caso con radicado<br/>spec 010]
  C --> D{¿El equipo sale de reservas?}
  D -->|Retirar de reservas| M["recursos/{id}.estado = mantenimiento<br/>no reservable (BR-007)"]
  D -->|No| C
  M --> R[Diagnóstico técnico]
  R -->|Equipo reparado| A["estado = activo<br/>vuelve a ser reservable"]
```

```mermaid
stateDiagram-v2
  [*] --> activo: alta del recurso
  activo --> mantenimiento: «Retirar de reservas para reparación»
  mantenimiento --> activo: «Equipo reparado: habilitar reservas»
  note right of mantenimiento
    Estado del recurso, no un bloqueo por franja.
    Los bloqueos por fecha y hora son de la spec 007.
  end note
```

## Requisitos funcionales

Todos IMPLEMENTED en el prototipo, salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | Los 40 computadores son recursos individuales `r-pc-01`…`r-pc-40`: categoría `c-puesto-pc`, ubicación `u-p2`, capacidad 1, duración de 30 a 120 min, anticipación de 7 días y código interno `PC-01`…`PC-40`. Las reglas y la disponibilidad son las del catálogo (spec 002) y las de reserva (spec 003) | S00 §8; BR-040 | `datos/catalogo.json` → `recursos/r-pc-NN` |
| FR-002 | Cada equipo tiene `codigoBarras` tomado del inventario del CRAI. **32 están asignados y 8 pendientes** (PC-04, 11, 13, 23, 25, 28, 31 y 38): estos llevan un valor provisional del tipo `CRAI-PC-04` y `codigoBarrasProvisional: true` | S00 §8; `datos/computadores-codigos.csv`; BR-040; Q-005 | `recursos/r-pc-04` |
| FR-003 | Donde se muestra un código provisional, la interfaz lo dice: la ficha añade «Código provisional del CRAI, pendiente de reemplazar por el código de inventario institucional» y la lista de equipos del formulario escribe «Código de barras pendiente» | S00 §7 | `ficha` (envoltorio), `xMantHTML` |
| FR-004 | El registro del recurso en Administración incluye el campo «Código de barras (inventario)» y una columna «Código de barras» que rotula «Provisional» cuando corresponde | Implementación | envoltorios de `CRUD.recursos.f` y `CRUD.recursos.cols` |
| FR-005 | Al guardar, el código de barras se valida: solo ASCII imprimible, máximo 40 caracteres, y único entre recursos. Al cambiarlo, `codigoBarrasProvisional` pasa a `false` | Implementación | `okBarcode`, envoltorio de `CRUD.recursos.check` |
| FR-006 | El símbolo Code 128 (subconjunto B, con dígito de control) se genera dentro de la plataforma, sin librería externa, y se dibuja como SVG accesible (`role="img"` con el número en `aria-label`) | ADR-007 | `C128`, `c128bars`, `code128SVG`, `.bcwrap` |
| FR-007 | La ficha pública del equipo muestra su código de barras renderizado con el número debajo y el botón «Reportar falla técnica» | S00 §7 | envoltorio de `ficha` |
| FR-008 | En Administración › «Espacios, puestos y equipos» el personal genera «Etiquetas de código de barras (PDF)»: 24 etiquetas por hoja carta con «CRAI-Biblioteca · UAO», el código y nombre del equipo, el símbolo y el número. Solo entran los recursos con código de barras activos y, si hay filtro de categoría general, los de ese grupo. La generación queda en auditoría | S00 §8; Implementación | `xEtiquetas`, `xEquipos`, botón `#xLbl` |
| FR-009 | El usuario reporta una falla desde la ficha del equipo o desde «Mis reservas» (reservas `confirmada`, `en_curso` o `finalizada` de un equipo con código de barras). Ambos caminos abren `#solicitud` con el tipo «Solicitud de mantenimiento», el equipo y el servicio relacionado precargados | S00 §5, §7 | `xIrMantenimiento`, envoltorio de `renderMis`, `xServEquipo` |
| FR-010 | En el formulario, el equipo se elige de la lista **o** se identifica escaneando o escribiendo su código de barras (también acepta el código interno). Al reconocerlo, selecciona el equipo y confirma «Equipo identificado: …»; si no, pide elegirlo de la lista | S00 §7 | `xMantHTML`, `xMantBind`, `xRecPorBarra` |
| FR-011 | El reporte pide el tipo de falla entre 4 opciones (hardware, software, ambos, no estoy seguro) y muestra las causas marcables del grupo o los grupos que correspondan a esa respuesta | Implementación | `XFALLA`, `xMantBind` |
| FR-012 | Las causas son datos administrables en `cfg/experiencia` (`causasHardware`, `causasSoftware`): hoy **10 de hardware y 8 de software**. Se editan en Administración › Catálogo y formularios, panel «Causas de falla técnica de equipos», una por línea | BR-041; Implementación | `xCausasPanel`, `xCausasBind`, `cfg/experiencia` en `datos/catalogo.json` |
| FR-013 | Validaciones propias del reporte: equipo obligatorio, tipo de falla obligatorio y al menos una causa marcada o una descripción de 10 caracteres o más. Las demás validaciones del caso son de la spec 010 | Implementación | `onsubmit` de `#xcf` |
| FR-014 | La solicitud **crea un caso** con radicado y guarda `equipo{recursoId, codigo, nombre, codigoBarras, codigoBarrasProvisional}`, `falla`, `causasHw` y `causasSw`. Sin descripción escrita, la del caso se arma con las causas marcadas | BR-041; S00 §7 | `xMantDatos`, `xCrearCaso` |
| FR-015 | El caso de mantenimiento genera un aviso adicional en la cola de correo para el correo de soporte, cuando está configurado, con el equipo en el asunto. No se envía nada sin SMTP institucional | BR-055; ADR-008 | `xCrearCaso`, `xMail` |
| FR-016 | El personal identifica un equipo con el mismo campo que valida reserva, QR o código de barras en «Reservas y asistencia». La ficha operativa muestra el símbolo, el equipo, su estado, la reserva vigente, las reservas de hoy y las fallas abiertas, con acceso a la reserva vigente y al reporte de falla | S00 §7 | envoltorio de `validarCodigo`, `#chkForm` |
| FR-017 | Dentro del caso, el personal usa «Retirar de reservas para reparación»: confirma indicando cuántas reservas activas desde hoy tiene el equipo, pone `estado: mantenimiento`, registra auditoría y deja nota en la conversación del caso. «Equipo reparado: habilitar reservas» lo devuelve a `activo` con su nota | BR-041; S00 §7 | `xMantPanel`, `xMantBindStaff` |
| FR-018 | **Un equipo que no está `activo` no se puede reservar:** la franja se marca «en mantenimiento» o «no disponible» y el intento se rechaza con «El recurso no está disponible para reservas en este momento.» | BR-007; BR-041 | `stBase`, `validar` (`base.js`) |
| FR-019 | El personal registra el diagnóstico técnico: causa confirmada entre 5 opciones y texto libre. Queda como dato interno del caso y se ve solo en las vistas del personal | Implementación | `XDIAG`, `xMantInfo`, `#xmG` |
| FR-020 | Existe el informe «11. Informe de mantenimiento de equipos» con resumen, detalle por equipo (incluido el código de barras), causas señaladas y lista de reportes. El motor de informes es de otra funcionalidad (F-14) | Implementación | `XINFORMES`, `xRepMantenimiento`, `xCausasCnt` |
| FR-021 | El recurso tiene `marca` y `modelo` en su modelo de datos. En los 40 computadores valen «Por definir»: el dato **falta** y no debe mostrarse como si fuera información real | `datos/catalogo.json`; [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) | `recursos/r-pc-NN` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Accesibilidad WCAG 2.1 AA: el símbolo lleva `role="img"` y `aria-label` con el número; el número también va en texto bajo el símbolo; cada campo del reporte tiene etiqueta visible y los errores se agrupan con `role="alert"` | IMPLEMENTED. Auditoría automática PENDING |
| NFR-002 | El código de barras en pantalla no depende de ninguna librería externa (SVG propio). El PDF de etiquetas sí depende de jsPDF 2.5.1 por CDN con versión fija y **sin SRI** (SEC-05); si no está cargado, avisa «No se pudo cargar el generador de PDF.» | IMPLEMENTED (ADR-007) |
| NFR-003 | Privacidad: la ficha pública del equipo no muestra quién reservó; el nombre de la persona de la reserva vigente aparece solo en la vista del personal (BR-008, Ley 1581) | IMPLEMENTED |
| NFR-004 | Validación en el servidor pendiente: hoy el cambio de `recursos/{id}.estado` y la escritura de `codigoBarras` se autorizan en el cliente por rol (SEC-04). Retirar un equipo de reservas debe validarse en el servidor | PENDING. Ver [../../docs/engineering/security.md](../../docs/engineering/security.md) |
| NFR-005 | Celular de 390 px: la ficha, el símbolo (`.bcwrap`, ancho `min(280px,100%)`) y el formulario de reporte sin desplazamiento horizontal de la página | No verificado |
| NFR-006 | Los códigos de barras y las causas de falla son datos administrables, no código | IMPLEMENTED |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-040 | Computadores 1 a 40 con código interno y código de barras; 8 pendientes | FR-001, FR-002, FR-003 |
| BR-041 | La solicitud guarda equipo, código de barras y causa, crea un caso; un equipo en mantenimiento no se reserva | FR-012, FR-014, FR-017, FR-018 |
| BR-007 | Un recurso en `mantenimiento` o en estado distinto de `activo` no se puede reservar | FR-018 |
| BR-008 | La vista pública no muestra quién reservó | NFR-003 |
| BR-051…BR-053 | Radicado, estados y conversación del caso | FR-014 (descritos en la spec 010) |
| BR-055 | Los correos quedan en cola; no se marcan como enviados sin SMTP | FR-015 |

## Dependencias con otros módulos

Todo se monta por envoltura, sin modificar `base.js` (ADR-005). Orden de carga: `modulos.js` va después de `base.js`.
- `ficha` (código de barras y botón de reporte), `renderMis` (botón en Mis reservas), `validarCodigo` (lectura del personal), `renderAdminTools` (botón de etiquetas), `CRUD.recursos` (campo, columna y validación), `xbServicios` (panel de causas).
- `xCrearCaso`, `xCasoUpd` y `xMail` del propio `modulos.js` (spec 010).
- `S.db`, `S.downloads` y `audit` como frontera de datos y auditoría (ADR-003).

## Fuera de alcance

- Reservar un computador y sus validaciones → [../003-reservation-booking/spec.md](../003-reservation-booking/spec.md).
- Catálogo y motor de disponibilidad → [../002-catalog-availability/spec.md](../002-catalog-availability/spec.md).
- El caso con radicado, su conversación, estados y escalamiento → [../010-cases-pqrsf/spec.md](../010-cases-pqrsf/spec.md).
- Bloqueos por fecha y hora y la administración del estado del recurso desde Administración → [../007-administration-catalog/spec.md](../007-administration-catalog/spec.md).
- Inventario de equipos en préstamo, hoja de vida del equipo y mantenimiento preventivo programado: no existen (F-23).
- Lectura con cámara del celular: el campo acepta un lector de códigos o texto escrito; no hay captura por cámara.

## Supuestos

- **A1.** El valor provisional `CRAI-PC-NN` es un marcador interno para que el equipo sea identificable mientras llega el código de inventario (Q-005); no corresponde a ninguna etiqueta física.
- **A2.** «Retirar de reservas para reparación» cambia el estado del recurso y no cancela las reservas ya existentes: el aviso de confirmación remite a gestionarlas en «Reservas y asistencia».
- **A3.** El servicio relacionado del reporte se deduce del grupo de reserva de clase `equipo` o, si no existe, de un servicio cuyo nombre contenga «equipo».

## Preguntas abiertas de esta spec

| Asunto | Estado |
|---|---|
| Códigos de barras de los computadores 4, 11, 13, 23, 25, 28, 31 y 38 | Q-005, abierta |
| `marca` y `modelo` de los 40 computadores («Por definir»): ¿se diligencian, se ocultan o se retiran del modelo? | `PENDIENTE (sin Q asignada)` |
| S00 §7 dice que un equipo en mantenimiento pasa a «fuera de servicio»; el código lo deja en `mantenimiento`, que es otro valor del mismo campo. ¿Cuál es el estado correcto? | `PENDIENTE (sin Q asignada)` |
| Correo de soporte técnico al que deben llegar los avisos de mantenimiento: `correoSoporte` está vacío | `PENDIENTE (sin Q asignada)` |
| Verificación de F-07: no hay evidencia conservada | Ver [test-cases.md](test-cases.md) |
