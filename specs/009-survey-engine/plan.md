# Spec 009 · Plan técnico

> Describe **cómo está implementado** el motor en el prototipo y qué falta para cerrar la spec. No define la implementación de producción (ADR-006 pendiente).

## Enfoque implementado

Un solo bloque de `modulos.js` («MÓDULO: ESTADÍSTICAS DE USABILIDAD Y EXPERIENCIA DEL USUARIO») sobre la base de CRAI Reserva, sin base de datos ni autenticación propias (S02 §16). Los módulos posteriores lo amplían envolviendo funciones (ADR-005, NFR-006).

| Pieza | Decisión | Requisitos |
|---|---|---|
| Estado | Objeto global `S.x` con los filtros (`d`, `cf`, `uf`, `kf`, `inf`), el borrador del editor (`draft`), la encuesta en curso (`encId`, `encStage`, `cur`) y las cachés de respuestas y clasificación | FR-016, FR-024 |
| Carga de datos | `xInit` suscribe `servicios`, `servCategorias`, `programas`, `encuestas`, `planes` y `cfg/experiencia` con `onSnapshot`; `respuestas` y `clasificacion/comentarios` completas **solo si `S.edit`**; las propias con `respuestas/{uid}` | FR-001, NFR-003 |
| Definición de encuesta | Documento por encuesta en `encuestas`, sin tabla de preguntas aparte: `preguntas[]` y `secciones[]` embebidos. El editor trabaja sobre una copia profunda (`S.x.draft`) y guarda con `set` | FR-001, FR-018 |
| Rutas públicas | `xRoute` resuelve `#experiencia`, `#solicitud`, `#mis-solicitudes` y `#encuesta-<id>`; `xShell` pinta el contenedor y `xRefresh` repinta | FR-007, FR-008 |
| Render de preguntas | `xQHTML` por tipo, con `qOpts` como única fuente de opciones; `xOrdered` agrupa por sección; `xVisMap` recalcula visibilidad en cada `change`/`input` | FR-011, FR-014, FR-017 |
| Lectura de respuestas | `xReadAns` normaliza: `multiple` → arreglo, `unica`/`sino` → texto, demás radios → número | FR-016, FR-022 |
| Indicadores | `xRange(desde,hasta)` arma el conjunto (respuestas, casos, reservas) y `xInd(RC)` calcula CSAT, NPS, CES y promedio en una sola pasada; `xGrupo` reutiliza `xInd` por grupo | FR-022, FR-023, FR-024 |
| Tipos nuevos | Envoltorio de `qOpts` y claves añadidas a `XQT` desde `encuesta-general.js`; `NA='na'` queda fuera de los indicadores porque `+'na'` es `NaN` | FR-012, FR-022 |
| Clasificación | `xClasificar` (función pura: texto + calificación → tema y tono) y `xComentarios` (une respuestas abiertas y descripciones de casos); la revisión humana se guarda en `clasificacion/comentarios` | FR-026, FR-027 |
| Servicios evaluables | `CRUD.servicios` y `CRUD.servCategorias` reutilizan el CRUD genérico de la base; `migrarServicios` (en `unificado.js`, solo con `window.CRAI_LOCAL`) aplica `SERV_UPS` y desactiva `SERV_RET` | FR-020, FR-021 |
| Roles | `TABS.push` con `XA` y `XAN`; `ROLN` agrega «Responsable de servicio» y «Analista» | FR-028 |

## Riesgos y deuda

- **R-05 (orden de carga):** `encuesta-general.js`, `perfil-encuesta.js` y `fin-reserva.js` deben cargarse **después** de `modulos.js`; si no, los envoltorios de `qOpts`, `XQT`, `xEncIntro` y `xRange` no se aplican y `frecuencia` y `valor5` quedarían sin opciones.
- **TD-011:** no hay suite versionada; los indicadores (NFR-005) no tienen prueba que garantice la diferencia 0 al migrar.
- **TD-001:** `programas` y `FACS` duplican los catálogos de perfil; afecta los agrupamientos por programa y facultad de FR-024.
- **Q-023:** el editor no conoce `matriz`, `sub`, `numero`, `ayuda` ni `na`. Hoy sobreviven porque `S.x.draft` es una copia profunda y `set` reescribe el documento completo, pero reordenar o cambiar el tipo de una pregunta de la encuesta general puede romper su estructura.
- **Defecto sospechado, sin ejecutar:** en `xEditor`, el manejador del campo «Valores positivos» (`k==='positivos'`) filtra con `!isNaN(n)&&s!==''`, y `s` no está declarado en ese ámbito; en modo estricto eso lanzaría `ReferenceError` al escribir en el campo. Requiere comprobación en el navegador antes de registrarlo como deuda.
- **Incoherencia entre dos lecturas del mismo campo:** `xInd` usa `q.indicador===undefined ? XIND_DEF[q.tipo] : q.indicador` (un `indicador:null` explícito **no** alimenta ningún indicador), mientras `xComentarios` usa `(q.indicador ?? XIND_DEF[q.tipo])` (un `null` **sí** cae al valor por defecto). Puede elegir como calificación de referencia una pregunta que el indicador ignora.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md), de T-009 en adelante.

1. Revisión y aprobación del motor por el CRAI (no hay PDR propio).
2. Verificación de los AC sin evidencia y suite de regresión versionada (TD-011).
3. Pruebas unitarias de `xInd` y `xClasificar` como funciones puras, con el conjunto de datos de la demo (NFR-005).
4. Decisión sobre Q-023 (bloquear la edición de `enc-general`) y sobre la eliminación de preguntas frente a PDR-014.
5. Decisión sobre Q-016 (IA) y Q-012 (metas de indicadores).
6. Respuesta a las dos preguntas abiertas nuevas de [spec.md](spec.md#preguntas-abiertas-de-esta-spec).
7. Auditoría de accesibilidad del formulario de encuesta y del editor.
