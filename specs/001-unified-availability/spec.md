# Spec 001 · Consulta unificada de disponibilidad

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** (Q-001) |
| Implementación | IMPLEMENTED en el prototipo: plataforma estable v22, demo v20, prototipo v16 y paquete (2026-12-04) |
| Verificación | VERIFIED (prototipo) para los AC marcados en [acceptance-criteria.md](acceptance-criteria.md). Sin pruebas con usuarios |
| Aprobación | Publicada por instrucción de la usuaria (PDR-023). **Aprobación institucional formal: PENDING** |
| Fuente | `references/source-documents/05-unificacion-consulta-disponibilidad.txt` (S05). **Truncada en la §11 «Selección de un…»**: lo que siga no está cubierto |
| Código | `references/original-prototype/prototipo-unificado/js/unificado.js`, `css/unificado.css` |
| Estado compartido | [../../docs/architecture/shared-state.md](../../docs/architecture/shared-state.md) |

## Principio

**Múltiples puntos de entrada, una única experiencia de búsqueda, dos representaciones de disponibilidad y un único proceso de reserva** (S05 §4, PDR-021).

## Problema

Antes de esta funcionalidad (AS-IS):
- La consulta de disponibilidad existía en **dos formas paralelas**:
  - la plataforma, con un hero vinotinto (Buscar, Fecha, Ubicación, Personas), pestañas de grupos, una barra lateral de filtros y la grilla del día;
  - la propuesta de bienvenida, con su propia tarjeta de búsqueda.
- La propuesta de resultados con ilustraciones grandes y muchas tarjetas **fue rechazada por los usuarios** (S05 §7, PDR-022).
- El usuario veía la grilla de todos los recursos antes de decir qué necesitaba.
- Al elegir un tipo, la hora final se ajustaba sola al máximo del tipo. Solo había un aviso breve en algunos casos, al cambiar la hora final.
- Las recomendaciones se aceptaban dentro del formulario.

Captura del AS-IS: `references/screenshots/retroalimentacion-usuaria/1204-1333-e1e35878.png`.

## Flujo

### AS-IS

```mermaid
flowchart LR
  H[Hero vinotinto: buscar texto, fecha,<br/>ubicación, personas] --> G[Pestañas de grupos + filtros laterales]
  G --> GR[Grilla de todos los recursos del día]
  GR -->|clic en franja| F[Formulario + recomendaciones]
  W[Bienvenida propuesta: tarjeta de búsqueda propia] -.no conectada.-> GR
```

### TO-BE (implementado)

```mermaid
flowchart LR
  E1[Buscador del inicio] --> Q((Consulta única S.u))
  E2[Menú «Reservar espacio» por piso] --> Q
  E3[«Espacios por piso»] --> Q
  Q --> R[Resultados #buscar:<br/>resumen editable · indicadores · pestañas]
  R --> L[«Espacios disponibles»:<br/>filas por tipo con expansión]
  R --> HD[«Horario del día»: grilla existente]
  L --> S[Selección → barra «Tu selección»]
  HD --> S
  S --> RC[Recomendaciones obligatorias]
  RC --> F[Formulario de reserva existente<br/>Paso 4 de 4]
  F --> OK[Confirmación + QR]
```

## Requisitos funcionales

Todos con estado IMPLEMENTED (prototipo), salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | El buscador del inicio, el menú «Reservar espacio» y las tarjetas de «Espacios por piso» llevan al **mismo** flujo y al mismo estado de consulta. No existe otro proceso de búsqueda ni de reserva | S05 §4, §10 | `elegirTipo`, `aplicar`, `shellBuscar` |
| FR-002 | El buscador del inicio tiene una posición prioritaria y pide tipo de espacio (agrupado por piso), fecha, hora inicial, hora final y personas, con el botón «Buscar espacios disponibles». Los filtros secundarios (piso, características y equipamiento, y accesibilidad **solo si hay datos reales**) se despliegan bajo demanda | S05 §6 | `formHTML`, `hayAccesibilidad` |
| FR-003 | La consulta se valida antes de buscar: fecha pasada, día sin servicio, hora inicial ya pasada hoy, fuera del horario de servicio, fin ≤ inicio y personas no enteras. Cuando hay una corrección posible (buscar hoy, el siguiente día de servicio o la próxima franja), se ofrece con un botón | Implementación; S05 §8 | `validarQ` |
| FR-004 | Al elegir un tipo se muestran su capacidad, duración máxima y si requiere aprobación. Si la consulta es incompatible (capacidad, duración mínima o máxima, anticipación), **se informa y se ofrece el ajuste**; no se ajusta en silencio | S05 §10 | `infoTipoHTML`, `motivoTipo` |
| FR-005 | Los resultados muestran un resumen de la consulta (fecha, horario, duración, personas, tipo, filtros activos) editable sin volver al inicio ni perder el contexto | S05 §7 | `chipsResumen`, `pintarResumen` |
| FR-006 | Indicadores de disponibles, ocupados o pendientes y no operativos, calculados con los datos reales. Siempre indican a qué fecha, horario y conjunto de recursos corresponden | S05 §7 | `evaluar`, `.kpi-ctx` |
| FR-007 | Pestañas Todos, Salas, Uso individual, Capacitaciones y Zonas de entretenimiento, tomadas de los grupos del catálogo y con su conteo. Cambiarlas no reinicia la búsqueda | S05 §7 | `S.u.grupo` |
| FR-008 | Una fila compacta por tipo con nombre, piso, capacidad, duración máxima, características, «x de y disponibles», aprobación previa y acción principal | S05 §7 | `tipoHTML` |
| FR-009 | Los tipos con varios recursos se expanden de forma progresiva («Ver N…»): mosaico compacto con número y estado. No se muestran los 40 computadores por defecto. Un tipo con un solo recurso libre se selecciona directamente | S05 §7 | `S.u.abiertos`, `.u-tiles` |
| FR-010 | Interruptor «Mostrar solo espacios disponibles», activado por defecto. Al desactivarlo se ven los demás recursos con menor protagonismo visual y su estado en texto | S05 §8 | `S.u.soloDisp` |
| FR-011 | Un recurso es «disponible» solo si está libre durante **todo** el rango pedido (BR-004) | S05 §8 | `estadoRango` |
| FR-012 | Sin resultados se ofrecen alternativas reales que cumplen las restricciones: horas cercanas con N recursos libres para la misma duración, otros tipos que sí cumplen, el siguiente día de servicio y modificar los filtros | S05 §8 | `alternativas` |
| FR-013 | Segunda representación «Horario del día» que **reutiliza la grilla existente**, con franjas de 15 min, el mismo conjunto de recursos y el horario consultado marcado. Encabezados fijos en escritorio y desplazamiento interno en celular. Las horas pasadas de hoy no se muestran | S05 §9 | `horario` (con `renderGrid`) |
| FR-014 | Pulsar una franja verifica la duración pedida, no solo 15 min. Si supera el máximo del recurso o el cierre, se avisa con un botón de ajuste; si cabe, se selecciona y la consulta pasa a ese horario | S05 §9 | `clicGrilla` |
| FR-015 | Al cambiar de vista o de pestaña se conservan la fecha, el horario, las personas, los filtros, la categoría y la selección válida. La disponibilidad se mantiene sincronizada en tiempo real. Al recargar la página la consulta se reinicia: decidir si debe persistir (PENDING, Q-001) | S05 §9 | `S.u` |
| FR-016 | Barra fija «Tu selección» con miniatura, recurso, piso, fecha, horario, personas, «Ver ficha», «Quitar», estado de las recomendaciones y «Continuar con la reserva» | Implementación; S05 §3 | `selBar` |
| FR-017 | Recomendaciones de uso obligatorias después de seleccionar y antes del formulario (BR-021). «Continuar» bloqueado hasta aceptar. La aceptación se liga al recurso y la fecha y se guarda en la reserva con su versión | S05 §3; S06; PDR-011 | `abrirRec`, `recOk`, envoltorios de `crearReserva` y `putItem` |
| FR-018 | Se pasa al **formulario de reserva existente** con recurso, horario y personas precargados («Paso 4 de 4»), el perfil precargado y el campo según el tipo de usuario (BR-059). No se piden de nuevo datos ya ingresados | S05 §7, §10 | `formReserva`, `campoReserva` |
| FR-019 | Si otra persona ocupa el recurso seleccionado antes de confirmar, se avisa «Ese horario acaba de ocuparse» y se quita la selección. La confirmación revalida con `claim` (BR-006) | S05 §8 | `abrirRec`, `uRefresh` |
| FR-020 | La ficha del recurso, abierta desde los resultados, muestra una foto real o de referencia y «Seleccionar este espacio» si está libre todo el rango | Implementación | envoltorio de `ficha` |
| FR-021 | El menú «Reservar espacio» agrupa los tipos por piso con sus nombres reales, miniatura, capacidad y duración. Al elegir un tipo se carga en la consulta, conservando los criterios compatibles | S05 §10 | `menu`, `elegirTipo` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Accesibilidad WCAG 2.1 AA: estado con texto, `aria-label` por celda, teclado, foco devuelto al cerrar los modales, alternativa en lista a la grilla | IMPLEMENTED. Auditoría automática PENDING |
| NFR-002 | Celular de 390 px: sin desplazamiento horizontal de la página; la grilla se desplaza dentro de su caja; barra de selección fija | VERIFIED (prototipo, t25 y t28) |
| NFR-003 | No mostrar «disponible» antes de recibir la ocupación de la fecha consultada | IMPLEMENTED (`S.u.ocupOk`) |
| NFR-004 | Privacidad: no mostrar quién ocupa (BR-008) | IMPLEMENTED |
| NFR-005 | Sin datos simulados: todo conteo sale del catálogo y la ocupación reales; los datos ficticios solo en la demo | IMPLEMENTED |
| NFR-006 | Identidad conservada: logo original, ilustraciones, tipografía y colores | IMPLEMENTED |
| NFR-007 | No modificar otros módulos salvo dependencias documentadas (ver abajo) | IMPLEMENTED |
| NFR-008 | Rendimiento: recálculo de resultados en cada cambio de ocupación sin bloquear la interfaz | Sin métrica definida (PENDING) |

## Dependencias con otros módulos

Están documentadas según S05 §3. Todas se resuelven por envoltura y sin modificar la base:
- `renderShell` y `renderNav` (inicio y menú);
- `renderGrid` (redirige al flujo unificado en `#inicio` y `#buscar`);
- `openDrawer`, `crearReserva`, `putItem` y `confirmacion` (recomendaciones y paso al formulario);
- `syncTimes` (sincroniza el horario editado en el panel con la consulta);
- `ficha`, `paintLogo` y `demoBar`.

La migración de servicios evaluables (`migrarServicios`) solo corre en copias locales.

## Fuera de alcance

Según S05 §3: administración, PQRSF, encuestas, experiencia, autenticación, mantenimiento y gestión de usuarios. También quedan fuera la vista «Plano» (F-22) y los elementos de la bienvenida no absorbidos (PDR-024).

## Supuestos

- **A1.** Los grupos del catálogo son las categorías visibles («Capacitaciones» es el grupo `g-eventos`).
- **A2.** La consulta por defecto es la próxima franja de 15 min, por 1 h y para 1 persona; si ya no cabe hoy, el siguiente día de servicio.
- **A3.** Las ilustraciones por tipo y por piso son las originales del CRAI. Zona Audiovisual y Zona de Películas reutilizan la de videojuegos hasta tener las suyas (Q-021).

## Preguntas abiertas de esta spec

Q-001 (aprobación y §11+ de S05), FR-015 (persistencia al recargar) y NFR-008 (métrica de rendimiento).
