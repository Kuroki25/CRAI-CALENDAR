# Spec 009 · Motor de encuestas administrables e indicadores de experiencia

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en el prototipo (F-10 y F-12 de [../../docs/product/project-status.md](../../docs/product/project-status.md)) |
| Verificación | **Reportada, sin scripts conservados.** Solo AC-018 tiene evidencia (t5, t6, t7). Los demás: `No verificado` |
| Aprobación | F-10 y F-12 marcadas «Aprobada: Sí» en `project-status.md`; sin PDR propio del motor. Decisiones relacionadas: PDR-010, PDR-014 |
| Fuente | `references/source-documents/02-estadisticas-experiencia-usuario.txt` (S02) §4, §5, §6, §11, §14, §15 |
| Código | `references/original-prototype/prototipo-unificado/js/modulos.js` (bloque «ESTADÍSTICAS DE USABILIDAD Y EXPERIENCIA DEL USUARIO»); extensiones en `encuesta-general.js`, `perfil-encuesta.js`, `fin-reserva.js`; `SERV_UPS` y `migrarServicios` en `unificado.js` |
| Frontera | Esta spec es el **motor**. Las specs 013 (`enc-fin-reserva`) y 014 (`enc-general`) son dos **instancias** de encuesta que corren sobre él |

## Principio

Una sola definición de encuesta, administrable como dato, alimenta automáticamente los indicadores CSAT, NPS y CES; las respuestas abiertas se **sugieren** por tema y las revisa el personal (S02 §5, §6, §11).

## Problema

S02 §5 pide «crear formularios reutilizables sin necesidad de programar» y §16 prohíbe duplicar bases de usuarios y servicios. Sin un motor único, cada encuesta nueva (experiencia de reserva, satisfacción general, servicios de formación) sería un formulario aparte con su propio cálculo de indicadores, y los resultados no serían comparables.

Dos correcciones de documentos previos quedan registradas aquí:

- La clasificación de respuestas abiertas **no usa un modelo de IA**: es por palabras clave y solo sugiere (BR-057, TD-012). S02 §11 nunca la exigió: dice que *si* se incorpora IA, debe ser sugerida y revisada por el personal. Si el CRAI quiere IA real, es Q-016.
- Los servicios retirados **se desactivan, no se borran** (PDR-010).

## Flujo

```mermaid
flowchart TD
  subgraph ADM[Administración · pestañas de Experiencia]
    E1[Encuestas · xbEncuestas] -->|Editar| ED[Editor · xEditor]
    ED -->|Guardar| DB[(encuestas)]
    E1 -->|Publicar / Cerrar / Duplicar / Eliminar| DB
    SV[Servicios evaluables · xbServicios] --> DBS[(servCategorias · servicios)]
  end
  DB --> L[#experiencia · Encuestas abiertas<br/>xListaEncuestas · filtra por poblacion]
  L -->|#encuesta-ID| I[Antes de comenzar · xEncIntro<br/>servicio · perfil · Ley 1581]
  I -->|iniciada| R[(respuestas/uid)]
  I --> P[Preguntas · xEncPreguntas<br/>cond · obligatorias visibles]
  P -->|completa| R
  P -.->|sino con abreCaso| CS[Caso · spec 010]
  R --> IND[xRange → xInd<br/>CSAT · NPS · CES]
  IND --> DASH[Dashboard · Indicadores y fórmulas · Resultados]
  R --> CL[xComentarios → xClasificar<br/>XTEMAS · sugerencia]
  CL --> REV[Respuestas abiertas<br/>el personal confirma] --> C[(clasificacion/comentarios)]
  I -. asistente=true .-> W[Asistente por secciones · spec 014]
  I -. perfilDinamico .-> PF[Perfil dinámico · spec 015]
  DB -. automatica=fin-reserva .-> FR[Evaluación por reserva · spec 013]
```

## Requisitos funcionales

Todos con estado IMPLEMENTED (prototipo), salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | La encuesta es un **dato administrable** de la colección `encuestas`, con `titulo`, `descripcion`, `estado`, `identificacion`, `poblacion`, `servicioIds`, `secciones`, `preguntas`, `inicio`, `fin`, `orden`, `plantilla` y `eliminado`. Los campos `asistente`, `automatica`, `perfilDinamico` y `versionPreguntas` los consumen los módulos que extienden el motor | S02 §5; [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) | `xInit`, colección `encuestas` |
| FR-002 | El catálogo trae **11 encuestas**: 10 marcadas `plantilla:true` (las plantillas iniciales de S02 §5) y `enc-fin-reserva`. Solo 2 están publicadas: `enc-general` y `enc-fin-reserva`; las 9 restantes son borradores. Las 11 son `confidencial` | S02 §5; CAT (`datos-catalogo.js`) | `C('encuestas')` |
| FR-003 | Estados de la encuesta: `borrador`, `publicada` y `cerrada`. Una encuesta se ofrece al público solo si está `publicada`, no `eliminado`, y la fecha de hoy está dentro de `inicio`–`fin` (ambas opcionales). Si está publicada pero fuera de fechas, la lista de administración lo rotula «Fuera de fechas» | S02 §5 | `xEncAbierta`, `xbEncuestas` |
| FR-004 | Publicar exige **al menos una pregunta activa** («Agrega al menos una pregunta activa antes de publicar.») y **al menos un servicio asociado** («Asocia al menos un servicio antes de publicar.»). Al publicar se fija `inicio` en hoy si estaba vacío y se registra `publicada` | S02 §5 | `[data-ep]` en `xbEncuestas` |
| FR-005 | Cerrar pasa el estado a `cerrada`. Eliminar es **borrado lógico** (`eliminado:true`, `estado:'cerrada'`) y se avisa que «Sus respuestas se conservan para los indicadores históricos». Nunca se borran respuestas | S02 §5, §15 | `[data-ec]`, `[data-ex]` |
| FR-006 | Duplicar crea una copia con `id` nuevo, título «… (copia)», `estado:'borrador'` y `plantilla:false`, sin tocar el original ni sus respuestas | S02 §5 | `[data-ed2]` |
| FR-007 | Cada encuesta publicada tiene un **enlace público** `#encuesta-<id>` y su **código QR** imprimible. El enlace requiere la URL pública configurada en «Correo y escalamiento»; si falta, se indica en lugar de inventarla | S02 §5 | `[data-eq]`, `xLink`, `qr` |
| FR-008 | La página `#experiencia` lista «Encuestas abiertas» ordenadas por `orden`, con el servicio o servicios asociados, la fecha de disponibilidad y cuántas veces la respondió la persona. Se filtran por **población objetivo** (`poblacion` vacía = todos los tipos de usuario). Sin encuestas abiertas se muestra «No hay encuestas abiertas en este momento» | S02 §5, §14 | `xListaEncuestas` |
| FR-009 | Antes de responder («Antes de comenzar») se pide el **servicio a evaluar** cuando la encuesta tiene más de un servicio activo asociado (si tiene uno solo, se toma sin preguntar), el perfil del encuestado y la **autorización de tratamiento de datos** (Ley 1581 de 2012), obligatoria | S02 §5, §15 | `xEncIntro` |
| FR-010 | Si `identificacion` es `identificada` se piden nombre, identificación y correo y se guardan en `datos`. Si es `confidencial` no se pide el nombre y se avisa «Esta encuesta es confidencial: no pedimos tu nombre y los resultados se presentan de forma agregada» | S02 §15; BR-056 contexto | `xEncIntro` |
| FR-011 | El motor soporta **12 tipos de pregunta**: `unica`, `multiple`, `csat` (1 a 5), `escala10` (0 a 10), `likert`, `sino`, `abierta`, `larga`, `estrellas`, `nps` (0 a 10), `ces` (escala 5 o 7) y `servicio` (Excelente a Muy malo). Las opciones de cada tipo salen de una sola función | S02 §5 | `XQT`, `qOpts`, `SERV_OPTS`, `CSAT5`, `LIKERT` |
| FR-012 | Los tipos se **amplían por extensión, sin tocar el motor**: `encuesta-general.js` envuelve `qOpts` y agrega `frecuencia` (Nunca a Siempre) y `valor5` (Nada a Extremadamente valioso), y la opción «No aplica / No sabe» en preguntas `servicio` con `na` | Implementación; ADR-005 | envoltorio de `qOpts` y `XQT` en `encuesta-general.js` |
| FR-013 | Cada pregunta declara el indicador que alimenta. Por defecto `servicio`, `csat` y `estrellas` alimentan CSAT; `nps`, NPS; `ces`, CES. El administrador puede fijarlo o dejarlo en «Ninguno», y una pregunta CSAT puede tener sus propios **valores positivos** | S02 §6 | `XIND_DEF`, `q.indicador`, `q.positivos` |
| FR-014 | Lógica condicional configurable: `cond:{q, vals}` muestra la pregunta solo si la respuesta de otra pregunta anterior está entre los valores marcados. La visibilidad se recalcula en cascada a cada cambio del formulario y una pregunta oculta no aporta respuesta | S02 §5 | `xVisible`, `xVisMap`, `qsel` |
| FR-015 | Las preguntas obligatorias se exigen **solo si están visibles**; al faltar alguna se listan sus textos en «Responde las preguntas obligatorias: …». Una pregunta con `activa:false` no se muestra ni se exige | S02 §5 | `xEncPreguntas`, `xVisible` |
| FR-016 | La respuesta se guarda en **dos fases** en `respuestas/{uid}.items[rid]`: al comenzar (`iniciada`, `completa:false`) y al enviar (`respuestas`, `completa:true`, `finalizada`). De esa diferencia salen «Encuestas incompletas» y la «Tasa de respuesta» | S02 §6 | `xEncIntro`, `xEncPreguntas`, `xUpsert` |
| FR-017 | Las preguntas pueden agruparse en **secciones**; las que no tienen sección (o apuntan a una inexistente) se muestran primero y luego cada sección en su orden. Una encuesta con `asistente:true` se entrega por pasos (spec 014) sobre el mismo registro de respuestas y las mismas reglas de visibilidad | S02 §5 | `xOrdered`, `esAsistente` |
| FR-018 | El editor de administración permite crear, editar y ordenar preguntas (subir, bajar), marcarlas obligatorias o activas, definir opciones, sección, indicador, valores positivos, escala CES y condición; y editar los datos generales, los servicios asociados y la población. Guardar valida: título, al menos una pregunta, todas con texto, al menos dos opciones en las de selección, al menos un valor en cada condición y `fin` no anterior a `inicio` | S02 §5 | `xEditor`, `#xeSave` |
| FR-019 | **No se duplican ni se reescriben preguntas**: una pregunta nueva entra con un `id` nuevo y la encuesta sube su `versionPreguntas`; el histórico de respuestas se conserva. La migración local de `enc-fin-reserva` solo reescribe la definición cuando `versionPreguntas` no es la vigente (`2026-12-v2`) | PDR-014 | `XNEWQ`, `versionPreguntas` en `fin-reserva.js` y `enc-general-def.js` |
| FR-020 | Los **servicios evaluables** son un catálogo administrable de dos niveles (`servCategorias` → `servicios`), con nombre, categoría, descripción, responsable, orden, indicadores relacionados (CSAT, NPS, CES), estado y vínculo opcional con un grupo o una categoría de CRAI Reserva para contar su uso. La tabla muestra cuántas encuestas tiene asociadas cada servicio | S02 §4 | `CRUD.servicios`, `CRUD.servCategorias`, `xbServicios` |
| FR-021 | Hay **45 servicios en 5 categorías**, 34 activos; la categoría «Comunicación oral y escrita» (`sc-coe`) y sus servicios quedan **inactivos, no borrados** (PDR-010), y las categorías inactivas se rotulan «(inactiva)». La actualización de los servicios vigentes se aplica también a los datos ya guardados en el navegador, desactivando lo retirado | PDR-010; S02 §4 | `SERV_UPS`, `SERV_RET`, `migrarServicios` (en `unificado.js`) |
| FR-022 | **Indicadores (BR-056)** calculados sobre las respuestas completas del periodo, con las fórmulas del código: CSAT `100 × positivos ÷ válidas` (positivos por defecto 4 y 5, configurables por pregunta o en `cfg/experiencia.positivos`); NPS `100 × (promotores − detractores) ÷ respuestas`, con promotores `≥ 9`, pasivos `7–8` y detractores el resto; CES promedio de `1 + (v − 1) × 4 ÷ (escala − 1)`, es decir **normalizado a 1–5**, con «fácil» `v ≥ escala − 1`, «difícil» `v ≤ 2` y el resto neutro; «Calificación promedio» = promedio de las respuestas con indicador CSAT. Los valores no numéricos (por ejemplo «No aplica») no entran en ningún indicador | BR-056; S02 §6 | `xInd` |
| FR-023 | Ficha técnica de **16 indicadores** con fórmula, descripción, fuente y periodo, más los 13 indicadores del dashboard. Cuando no hay datos suficientes el valor se muestra como «—», sin rellenar | S02 §6 | `XDEF`, `xbIndicadores`, `xKpis` |
| FR-024 | Un mismo periodo y conjunto de filtros (desde, hasta, periodo rápido, tipo de usuario, programa, facultad, categoría, servicio y encuesta) alimentan el dashboard, la ficha de indicadores y los informes, y permiten **comparar dos periodos**. Los resultados se agrupan por servicio, tipo de usuario, programa y mes | S02 §10 | `xRange`, `xFiltrosHTML`, `xGrupo`, `xMes` |
| FR-025 | Cada encuesta tiene su vista «Resultados» en tiempo real: iniciadas, completadas, tasa de respuesta, cobertura de la población objetivo, CSAT, NPS, CES y la distribución de cada pregunta, con filtro por servicio asociado. Las preguntas abiertas no se grafican: remiten a «Respuestas abiertas» | S02 §5, §6 | `xResultados` |
| FR-026 | **Clasificación de respuestas abiertas (BR-057)**: cada respuesta `abierta` o `larga` y cada descripción de caso recibe un tema **sugerido** entre 9 temas más «Otras observaciones», contando palabras clave sin tildes, y un tono (positivo, oportunidad de mejora o neutro) ajustado con la calificación CSAT de la misma respuesta. **No usa un modelo de IA** | BR-057; S02 §11 | `XTEMAS`, `XPOS`, `XNEG`, `xClasificar`, `xComentarios` |
| FR-027 | El personal **revisa y confirma** la sugerencia: puede cambiar tema y tono; la revisión se guarda en `clasificacion/comentarios` con quién y cuándo, prevalece sobre la sugerencia y la fila queda marcada «Revisado». La pantalla declara que «La clasificación automática es una sugerencia por palabras clave y debe confirmarla el personal» | BR-057; S02 §11 | `xbComentarios`, `XLEAD.xcomentarios` |
| FR-028 | Las pestañas del módulo y sus roles: «Dashboard de experiencia», «Indicadores y fórmulas» y «Respuestas abiertas» para superadmin, admin y analista; «Encuestas» y «Servicios evaluables» solo para superadmin y admin | S02 §14; [../../docs/architecture/current-architecture.md](../../docs/architecture/current-architecture.md#roles-y-pestañas) | `TABS.push`, `XA`, `XAN` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Privacidad: una encuesta `confidencial` no guarda nombre, identificación ni correo. La respuesta guarda el **perfil del momento** (tipo de usuario y un solo dato) y no datos personales innecesarios (constitución art. 7, Ley 1581) | IMPLEMENTED. `perfilVersion` solo lo escribe `perfil-encuesta.js` (spec 015) |
| NFR-002 | Los dashboards y los informes muestran resultados **agregados**, sin datos personales; el PDF rotula «Datos agregados, sin información personal» | IMPLEMENTED |
| NFR-003 | Las respuestas de todos los usuarios solo se cargan con permiso de edición (`S.edit`); un participante solo lee las suyas | IMPLEMENTED en el cliente. Validación en servidor: PENDING (ver [../../docs/engineering/security.md](../../docs/engineering/security.md)) |
| NFR-004 | Sin datos simulados: todo indicador sale de respuestas, casos y reservas reales; «—» cuando no hay datos. Los datos ficticios solo en la demo y rotulados | IMPLEMENTED |
| NFR-005 | Equivalencia funcional al migrar: los indicadores deben calcularse con **diferencia 0** sobre el mismo conjunto de datos (criterio 3 de [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md#criterios-de-equivalencia-funcional)). Por eso FR-022 transcribe las fórmulas del código | PENDING (no hay suite que lo compruebe, TD-011) |
| NFR-006 | El motor se amplía **envolviendo** sus funciones, sin modificarlo (ADR-005): `qOpts`, `XQT`, `xEncIntro`, `xEncPreguntas`, `xRange` y `xListaEncuestas` tienen envoltorios en los módulos posteriores; el orden de carga importa (R-05) | IMPLEMENTED |
| NFR-007 | Todo dato interpolado se escapa con `esc()` en el render del formulario, el editor y las tablas | IMPLEMENTED |
| NFR-008 | Accesibilidad WCAG 2.1 AA: `fieldset`/`legend` por pregunta, `role="alert"` en los errores, grupos de radio con etiqueta visible | IMPLEMENTED parcialmente. Auditoría: PENDING |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-056 | CSAT con positivos configurables (4 y 5 por defecto); NPS 9–10 / 7–8 / 0–6; CES normalizado a 1–5 | `xInd` (FR-022) |
| BR-057 | La clasificación de abiertas es por palabras clave, solo sugiere, y la revisa el personal | `xClasificar`, `xbComentarios` (FR-026, FR-027) |
| BR-058 | Encuesta general: 18 preguntas en 10 secciones con condicionales y escalas propias | Instancia en la spec [014](../014-general-survey/spec.md); el motor aporta FR-011, FR-012, FR-014, FR-017 |
| BR-059 | Perfil del encuestado único y sincronizado | `xEncIntro` escribe en `perfiles/{uid}`; detalle en la spec [015](../015-unified-profile/spec.md) |
| BR-060 | La encuesta general se rotula «1 vez al semestre», pero hoy se puede responder varias veces | `xListaEncuestas` informa «Ya la respondiste …»; el motor **no** limita repeticiones (Q-013) |
| BR-037 | Una evaluación por reserva, recuperable 60 días | Instancia en la spec [013](../013-reservation-experience-survey/spec.md) |
| BR-050…BR-055 | Casos, radicado y cola de correo | El motor solo abre el formulario de caso cuando una pregunta `sino` con `abreCaso` se responde «Sí»: spec [010](../010-cases-pqrsf/spec.md) |

## Dependencias con otros módulos

- **Base** (`base.js`): `TABS`, `ROLN`, `rol()`, `isStaff()`, `CRUD`, `crudTable`, `formCRUD`, `openForm`, `tbl`, `hbars`, `vbars`, `audit`, `toast`, `confirmDlg`, `qr`, `esc`, `act`, `C`, `get`, `sorted`.
- **Datos** (ADR-003): colecciones `encuestas`, `servicios`, `servCategorias`, `programas`, `planes`, documentos `cfg/experiencia`, `respuestas/{uid}` y `clasificacion/comentarios`.
- **Extensiones que dependen del motor:** `encuesta-general.js` (tipos nuevos, asistente), `perfil-encuesta.js` (perfil dinámico, filtros de dependencia y facultad sobre `xRange`), `fin-reserva.js` (encuesta automática al terminar la reserva y sección «Tu experiencia»).
- **Servicios evaluables ↔ CRAI Reserva:** `xServDeReserva` cuenta una reserva como uso del servicio vinculado por `categoriaReservaId` o `grupoReservaId`.
- `xbServicios` lo envuelve el módulo de equipos para añadir las causas de falla técnica (F-07): no es parte de esta spec.

## Fuera de alcance

Se citan, no se duplican:

- La encuesta de experiencia del servicio de reserva y su panel → spec [013](../013-reservation-experience-survey/spec.md).
- La encuesta general, su asistente y su panel de resultados → spec [014](../014-general-survey/spec.md).
- El perfil dinámico del encuestado y su sincronización (BR-059) → spec [015](../015-unified-profile/spec.md).
- Los casos con radicado, escalamiento y cola de correo → spec [010](../010-cases-pqrsf/spec.md).
- Los informes, el PDF y las exportaciones con filtros → spec [012](../012-experience-reports/spec.md).
- Los planes de acción y los hallazgos sugeridos → spec [011](../011-action-plans/spec.md).
- «Usuarios y caracterización» (`xusuarios`), la importación de usuarios y el dashboard de reservas.

## Supuestos

- **A1.** Las 10 encuestas `plantilla:true` del catálogo corresponden a las plantillas iniciales que pide S02 §5; `enc-coe` se conserva como borrador aunque su categoría de servicio esté inactiva (PDR-010).
- **A2.** `estrellas`, `escala10`, `frecuencia` y `valor5` son los nombres reales de los tipos; el modelo de dominio los nombra «valor» y omite dos: se corrige citando esta spec.
- **A3.** «Respuestas abiertas» muestra todo el histórico: sus filtros son palabra clave, servicio, tema y tono, no el periodo del dashboard.
- **A4.** Ninguna encuesta del catálogo es `identificada`; la ruta identificada existe en el motor pero no la ejercita ningún dato real.

## Preguntas abiertas de esta spec

| ID | Qué bloquea aquí |
|---|---|
| Q-016 | Si se requiere clasificación con IA real, con autorización y protección de datos (FR-026) |
| Q-023 | La encuesta general usa `matriz`, `sub`, `numero`, `ayuda` y `na`, que el editor no maneja: hay que decidir si se bloquea su edición desde el editor (FR-018) |
| Q-022 | Servicios evaluables: ¿agregar Sala de capacitaciones?, ¿agrupar formación por ruta?, ¿duplicado de Curso Piloso? (FR-020, FR-021) |
| Q-013 | Límite «1 vez al semestre»: el motor no limita repeticiones (BR-060) |
| Q-012 | Metas institucionales de CSAT, NPS y CES: los umbrales 85 %, 70 % y «NPS > 0» que hoy usan los textos de análisis no están aprobados (FR-023) |
| PENDIENTE (sin Q asignada) | Las encuestas confidenciales se guardan en `respuestas/{uid}`: administración puede ver **qué** encuestas respondió cada persona y con qué servicio y fecha (`xUsuarioDet`), aunque no las respuestas. ¿Es aceptable para una encuesta confidencial? |
| PENDIENTE (sin Q asignada) | El editor permite **eliminar** una pregunta (`[data-qx]`), lo que contradice PDR-014 («sin eliminar preguntas; se conserva el histórico»). ¿Se deja solo desactivar? |
