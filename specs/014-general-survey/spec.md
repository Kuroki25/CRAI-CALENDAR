# Spec 014 · Encuesta de satisfacción general del CRAI-Biblioteca

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en el prototipo (2026-12-04). Funcionalidad responsable: F-17 |
| Verificación | VERIFIED (prototipo) para los AC marcados en [acceptance-criteria.md](acceptance-criteria.md), con los scripts t14, t15 y t16 |
| Aprobación | PDR-013 y PDR-014, APPROVED por el equipo CRAI el 2026-12-04. **Tres cuestiones abiertas sin resolver: Q-008, Q-013 y Q-023** |
| Fuente | `references/source-documents/09-actualizacion-encuesta-general.txt` (S09, completo); perfil del encuestado en S08 |
| Código | `references/original-prototype/prototipo-unificado/js/enc-general-def.js` (definición) y `js/encuesta-general.js` (305 líneas: asistente, reanudación, resultados y estilos `eg-` inyectados en `#egCss`) |

## Principio

**Un instrumento largo se responde en secciones cortas, el avance nunca se pierde y el histórico de preguntas no se destruye** (S09 §4, §7; PDR-014).

## Problema

La encuesta general vivía como una encuesta más del motor genérico (spec [009](../009-survey-engine/spec.md)): `xEncPreguntas` pintaba **todas** las preguntas de una vez, con secciones solo como encabezados (`xOrdered`, `h2.xsec`), sin progreso, sin navegación y sin guardado. S09 §2 agregó 18 preguntas con matrices de hasta 14 aspectos: en una sola pantalla el instrumento era inabordable y una interrupción perdía todo lo respondido.

S09 §7 impuso además dos restricciones: **no eliminar ni duplicar** preguntas o funcionalidades existentes, y conservar los perfiles y catálogos ya incorporados.

## Flujo

```mermaid
flowchart TD
  L["#experiencia · lista de encuestas<br/>(xListaEncuestas)"] --> I["#encuesta-enc-general · «Antes de comenzar»<br/>perfil dinámico (spec 015)"]
  I -. "si hay una respuesta sin terminar" .-> RE["Aviso «Tienes esta encuesta sin terminar»<br/>.eg-resume · #egResume"]
  RE --> W
  I -->|"#xiGo crea rid con perfil y perfilVersion"| W["Asistente: sección i de 10<br/>#egf · barra .eg-prog"]
  W -->|"#egNext: validar() de la sección"| W
  W -->|"#egPrev"| W
  W -->|"#egSave"| G["guardar(): paso + respuestas<br/>respuestas/{uid}.items[rid]"]
  G --> L
  W -->|"última sección"| F["Paso final .eg-final<br/>«¡Muchas gracias por participar…»"]
  F -->|"#egFin: revisión completa"| OK["Confirmación .eg-ok<br/>completa:true · finalizada"]
  OK --> P["Panel «Resultados de la encuesta general»<br/>5 vistas + Excel y CSV"]
```

## Requisitos funcionales

Todos con estado IMPLEMENTED (prototipo), salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | Existe **una sola** encuesta general, `enc-general`, publicada con vigencia `2026-11-25` a `2027-06-30`. El asistente por secciones se activa solo cuando la definición trae `asistente: true`; las demás encuestas siguen con el motor genérico | S09 §7; BR-058 | `ENC_GENERAL`, `esAsistente`, envoltorio de `xEncPreguntas` |
| FR-002 | La encuesta tiene **18 preguntas numeradas en 10 secciones** temáticas. En la definición son 60 registros activos: las filas de las 7 matrices y los 2 campos condicionales comparten el número de su pregunta | S09 §2; PDR-014; BR-058 | `CRAI_EG_DEF.secciones`, `activas`, `pasosDe` |
| FR-003 | Se muestra **una sección por pantalla**, nunca todas las preguntas a la vez. El paso se calcula sobre las secciones que tienen al menos una pregunta activa | S09 §4 | `asistente`, `pasosDe`, `pinta` |
| FR-004 | Barra de progreso con «Sección i de N», «X% completado» y una marca por sección, más un paso final. En el paso final el rótulo es «Último paso» | S09 §4 | `.eg-prog`, `.eg-pb`, `.eg-steps` |
| FR-005 | Botones «Anterior», «Siguiente» y «Guardar y continuar después». «Anterior» está deshabilitado en la primera sección | S09 §4 | `#egPrev`, `#egNext`, `#egSave` |
| FR-006 | Cada pregunta muestra «Pregunta N», su texto, el texto de ayuda cuando lo tiene, el aspecto a evaluar en las de una sola fila y un asterisco con `aria-label="obligatoria"` | S09 §2, §4 | `bloqueHTML`, `.eg-num`, `.eg-req`, `.eg-asp`, `.eg-help` |
| FR-007 | Las preguntas con varios aspectos se pintan como **matriz Likert**: una fila por aspecto y una columna por opción, agrupadas por el campo `matriz` (P3, P5, P6, P8, P9, P12 y P14) | S09 §3 | `bloques`, `.eg-mx`, `.eg-mt`, `.eg-mrow` |
| FR-008 | Por debajo de 720 px las matrices se convierten en **tarjetas por aspecto** con opciones en pastillas, sin encabezado de columnas y sin desplazamiento horizontal | S09 §3 | `@media (max-width:720px)` en `#egCss` |
| FR-009 | Campos condicionales: el motivo de no visitar el CRAI aparece solo si P1 es «No la visito. ¿Por qué?» (`g1_otro`) y el motivo libre solo si P2 incluye «Otro. ¿Cuál?» (`g2_otro`). Se reutiliza la regla de visibilidad del motor | S09 §2 | `cond`, `visible`→`xVisible`, `.eg-sub` |
| FR-010 | Tres escalas de valor y una dicotómica: **servicio o Likert de satisfacción** 1 Muy malo a 5 Excelente, con «No aplica / No sabe» cuando la pregunta trae `na`; **frecuencia** 1 Nunca a 5 Siempre; **valor** 1 Nada valioso a 5 Extremadamente valioso; y Sí / No | S09 §3; BR-058 | `LIK`, `FREC`, `VAL5`, `opcionesDe`, envoltorio de `qOpts` |
| FR-011 | Las preguntas de frecuencia usan la escala de frecuencia y **no** la de satisfacción (P7, `tipo: frecuencia`) | S09 §3 | `CRAI_EG_DEF` pregunta `g7`, `FREC` |
| FR-012 | Al pasar de sección se validan solo las obligatorias **visibles** de esa sección: resumen «Te falta responder las preguntas N, M», marca roja en el bloque, nombre de los aspectos faltantes en las matrices, desplazamiento y foco al primer faltante | S09 §4 | `validar`, `#egE`, `.eg-err`, `.eg-q.bad`, `.eg-mrow.bad` |
| FR-013 | Al volver a una sección anterior se conservan todas las respuestas ya dadas, incluidas las de selección múltiple y los campos condicionales | S09 §4 | `leer`, `controlHTML`, objeto `ans` |
| FR-014 | El avance se guarda en `respuestas/{uid}.items[rid]` con `respuestas`, `paso` y `actualizado` al pulsar «Siguiente», «Anterior» o «Guardar y continuar después». Al guardar y salir se avisa «Guardamos tu avance…» y se vuelve a `#experiencia` | S09 §4 | `guardar`, `toast` |
| FR-015 | Al volver a la encuesta, si hay una respuesta sin terminar con `paso > 0` se ofrece «Continuar donde quedé», indicando «Vas en la sección i de N». Si hay varias se toma la de `actualizado` más reciente | Implementación; S09 §4 | envoltorio de `xEncIntro`, `.eg-resume`, `#egResume` |
| FR-016 | Las respuestas de preguntas que dejaron de ser visibles por un cambio de condición se guardan como `null`, no se borran ni se envían como válidas (sin BR asignada) | Implementación | `guardar` → `limpio` |
| FR-017 | Un paso final muestra «¡Muchas gracias por participar en nuestra encuesta de satisfacción!» con su mensaje, «Anterior» y «Finalizar encuesta». Antes de enviar se revisan **todas** las secciones y, si falta algo, se avisa y se lleva a esa sección | S09 §5 | `.eg-final`, `#egFin` |
| FR-018 | Al enviar se marca `completa: true` con `finalizada` y se muestra la confirmación con la fecha y hora en español de Colombia y los enlaces «Ver otras encuestas» y «Registrar una sugerencia, queja o felicitación» | S09 §5 | `.eg-ok`, `.eg-ok-a` |
| FR-019 | Antes de comenzar se pide el perfil del encuestado (tipo de usuario y un solo campo) y la autorización de tratamiento de datos; el perfil del momento queda en la respuesta con `perfilVersion: '2026-12'`. **Definido en la spec [015](../015-unified-profile/spec.md)**; aquí solo se consume | S08; PDR-013; BR-059 | `introPerfil`, `campoDe` |
| FR-020 | La encuesta es **confidencial** (`identificacion: 'confidencial'`): no pide nombre, identificación ni correo, y lo dice en el formulario. Solo se piden los datos del perfil necesarios para analizar por población | BR-058; Ley 1581 de 2012; constitución art. 7 | `introPerfil` (rama `ident`), `CRAI_EG_DEF.identificacion` |
| FR-021 | Pestaña «Resultados de la encuesta general» con cinco vistas propias: Uso del CRAI, Satisfacción por aspecto, Comparar por tipo de usuario, Resultados por pregunta y Opiniones y sugerencias | S09 §6 | `vistas`, `vista`, `.eg-vt`, `TABS.push(['xperfiles'…])` |
| FR-022 | «Oportunidades de mejora»: hasta 6 aspectos con menor porcentaje de respuestas Bueno o Excelente, con un mínimo de 3 respuestas, indicando sección y número de pregunta (sin BR asignada) | S09 §6 | `peor`, `.eg-mejora` |
| FR-023 | Exportación a Excel y CSV de las respuestas filtradas: una columna por pregunta rotulada `P<n> · <aspecto>`, las etiquetas de las opciones en texto, el perfil y el estado; el Excel agrega la hoja «Satisfacción por aspecto» | S09 §6 | `exportar`, `#pfXl`, `#pfCsv` |
| FR-024 | Las vistas por secciones solo consideran respuestas de la versión nueva (identificadores `g*`); si no hay, lo dicen y remiten a «Perfiles» y a Encuestas, donde siguen las de la versión anterior (sin BR asignada) | PDR-014 | `vista` (`R=L.filter(... startsWith('g'))`) |
| FR-025 | Las 11 preguntas de la versión anterior se conservan en la definición con `activa: false` y `version: 'anterior'`: no se eliminan ni se duplican. La definición lleva `versionPreguntas: '2026-12'` y una pregunta nueva se agrega con un identificador nuevo y una versión nueva, conservando las respuestas antiguas tal como se dieron | S09 §7; PDR-014 | `CRAI_EG_DEF.preguntas` (`q1`…`q11`), `activas`, `versionPreguntas` |
| FR-026 | El ícono de «Tu experiencia» rotula la encuesta «(1 vez al semestre)», pero **no existe regla que lo cumpla**: la lista de encuestas invita a responderla de nuevo y no hay control de duplicados ni de periodo en el código | BR-060; PDR-017 | Rótulo IMPLEMENTED en `fin-reserva.js:251`; `xListaEncuestas` («Ya la respondiste N veces; puedes responderla de nuevo…»). **Límite PENDING (Q-013)** |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Accesibilidad WCAG 2.1 AA: `role="radiogroup"` por pregunta y por fila de matriz, `aria-label` con aspecto y opción en cada celda, `role="progressbar"` con `aria-valuenow`, `role="alert"` en los errores, foco al título de la sección al cambiar de paso y áreas táctiles de 44 px o más | IMPLEMENTED. Auditoría automática PENDING |
| NFR-002 | Celular de 390 px: sin desplazamiento horizontal de la página, también en las matrices de 14 aspectos | VERIFIED (prototipo, t16) |
| NFR-003 | Todo dato interpolado se escapa con `esc()`, incluidos los textos libres de los comentarios en el panel | IMPLEMENTED |
| NFR-004 | No se modifica la base ni el motor de encuestas: todo se agrega por envoltura de `xEncPreguntas`, `xEncIntro` y `qOpts` (ADR-005), en el último lugar del orden de carga | IMPLEMENTED (R-05) |
| NFR-005 | Toda la E/S pasa por la frontera de datos (`S.db`, `S.downloads`), nunca por `localStorage` directo | IMPLEMENTED (ADR-003) |
| NFR-006 | Privacidad: ninguna vista de resultados muestra nombre, identificación ni correo; los comentarios se acompañan solo del tipo de usuario, el programa o la dependencia y la fecha | IMPLEMENTED |
| NFR-007 | Si falla el guardado al avanzar, el paso se devuelve, el botón se vuelve a habilitar y se informa el error: no se pierde lo respondido ni se avanza en falso | IMPLEMENTED |
| NFR-008 | Longitud del instrumento: sin métrica de abandono definida. Los indicadores «Encuestas incompletas» y «Tasa de respuesta» existen en el módulo de experiencia, pero no hay meta acordada | PENDING |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-056 | Fórmulas CSAT, NPS y CES. Aquí solo se consumen: las preguntas de servicio llevan `indicador: 'csat'` | `xInd` (spec [009](../009-survey-engine/spec.md)); `pctPos` y `prom` para las vistas propias |
| BR-058 | 18 preguntas en 10 secciones, con condicionales, avance guardado y las escalas de la encuesta | FR-002, FR-004, FR-009, FR-010, FR-014 |
| BR-059 | Perfil del encuestado: tipo obligatorio y un solo campo, sincronizado. Definido en la spec [015](../015-unified-profile/spec.md) | FR-019 |
| BR-060 | El rótulo «1 vez al semestre» no tiene hoy regla que lo cumpla | FR-026 (PENDING, Q-013) |

## Dependencias con otros módulos

Todas se resuelven por envoltura, sin modificar la base (ADR-005):

- `modulos.js`: `xEncuestaView`, `xEncAbierta`, `xListaEncuestas`, `xEncIntro`, `xEncPreguntas`, `xVisible`, `qOpts`, `XQT`, `SERV_OPTS`, `xServNom`, `TABS`, `xBody`, `xResp`, `xInd` y `get`/`esc`/`toast` de la base.
- `perfil-encuesta.js`: `introPerfil` (perfil dinámico) y la pestaña `xperfiles`, que es donde se montan las cinco vistas y los dos botones de descarga.
- `fin-reserva.js`: el ícono «Diligenciar» que lleva a `#encuesta-enc-general` con el rótulo semestral (spec [013](../013-reservation-experience-survey/spec.md)).
- `window.XLSX` desde CDN para el Excel; si no está cargado se avisa y no se descarga.
- Orden de carga obligatorio: `enc-general-def.js` antes de `encuesta-general.js`, y ambos después de `perfil-encuesta.js`.

## Fuera de alcance

- Motor de encuestas, tipos de pregunta, servicios evaluables y fórmulas CSAT, NPS y CES → spec [009](../009-survey-engine/spec.md) (BR-056).
- Encuesta de experiencia por reserva y los íconos «Diligenciar» → spec [013](../013-reservation-experience-survey/spec.md) (BR-037, PDR-017).
- Perfil dinámico del encuestado y su sincronización → spec [015](../015-unified-profile/spec.md) (BR-012, BR-059, PDR-013).
- Informes PDF y filtros del módulo de experiencia → spec [012](../012-experience-reports/spec.md).
- Editor de encuestas de administración → specs [007](../007-administration-catalog/spec.md) y [009](../009-survey-engine/spec.md). **El editor no maneja secciones, matrices, filas, campos condicionales ni «No aplica»: guardar `enc-general` desde él puede romper la estructura. Decidir si se bloquea esa edición es Q-023.**

## Supuestos

- **A1.** El campo `escala: "frecuencia-visita"` de P1 es un rótulo informativo: ninguna función lo lee (verificado por grep); las opciones salen de `opciones`.
- **A2.** La escala de servicio se pinta ascendente en el asistente (`LIK`, Muy malo → Excelente) y descendente en el motor (`SERV_OPTS`, Excelente → Muy malo). Se asume que la diferencia es de presentación y que el valor guardado (1 a 5) es el mismo.
- **A3.** Cada «Comenzar encuesta» crea un `rid` nuevo, por lo que pueden coexistir varias respuestas sin terminar; la reanudación toma la más reciente por `actualizado`.
- **A4.** La migración de la definición guardada en el navegador (`migrar`) solo corre en las versiones locales y solo si la encuesta guardada aún no tiene `asistente`.

## Preguntas abiertas de esta spec

Las tres primeras son el contenido principal de esta spec y bloquean su cierre.

- **Q-008 · validez del instrumento.** Las preguntas 10 a 13 usan la escala de servicio (Excelente…Muy malo), pero P11 y P12 son **afirmaciones** («En general, los servicios del CRAI favorecen el desarrollo académico…», «El espacio del CRAI estimula el estudio…») y P10 y P13 son preguntas cuya respuesta natural es acuerdo o corresponsabilidad, no calidad. Una afirmación respondida con «Excelente» produce un dato que no se puede interpretar: no se sabe si la persona está de acuerdo con la afirmación o si califica bien aquello de lo que habla, y ese dato entra igual al CSAT y a «Satisfacción por aspecto» (`filas` en la vista `satisfaccion`). **No es un problema estético, es de validez.** El código cumple S09 §2, que asigna «escala Likert» a esas cuatro preguntas: cambiarla exige modificar el instrumento y, con él, la comparabilidad de las respuestas ya recogidas (FR-025).
- **Q-013 y U-05 · rótulo sin regla.** La encuesta se rotula «1 vez al semestre» (enero–junio y julio–diciembre), pero hoy se puede responder varias veces: verificado en el código, no hay control de duplicados ni de periodo. Al contrario, `xListaEncuestas` dice «Ya la respondiste N veces; puedes responderla de nuevo para evaluar otro servicio» y `xEncIntro` crea un `rid` nuevo cada vez. Falta decidir si el límite se aplica, con qué periodo y qué se le dice a quien ya respondió (BR-060, PDR-017).
- **Q-023 · integridad de `enc-general`.** La estructura por secciones no la maneja el editor de encuestas de administración: `xEncPreguntas` del editor no edita `seccionId`, `matriz`, `fila`, `sub`, `na` ni `numero`, y el listado de encuestas cuenta 71 registros de pregunta en lugar de las 18 numeradas. Guardar la encuesta desde el editor puede dejarla sin secciones o sin matrices. Falta decidir si se bloquea la edición de `enc-general` desde el editor.
- **PENDIENTE (sin Q asignada).** La encuesta general pide «Servicio que vas a evaluar» en «Antes de comenzar», porque su definición trae 26 `servicioIds` y el intro muestra el selector cuando hay más de uno. Una encuesta general de satisfacción no se refiere a un servicio concreto, y ese `servicioId` es además la justificación con la que se invita a responderla de nuevo (Q-013). Decidir si la encuesta general debe pedir un servicio.
- **PENDIENTE (sin Q asignada).** P15 y P16 son obligatorias, de texto libre y sin «No aplica»: nadie puede terminar la encuesta sin escribir dos comentarios. S09 §2 las declara obligatorias; confirmar si se mantiene.
- **PENDIENTE (sin Q asignada).** Vigencia: la definición cierra la encuesta el 2027-06-30 (`fin`) y `xEncAbierta` deja de mostrarla ese día. Falta definir quién la renueva y con qué periodicidad.
