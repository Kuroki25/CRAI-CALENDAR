# Spec 008 · Medición del uso de los espacios y exportación de reservas

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en el prototipo (F-09 de [../../docs/product/project-status.md](../../docs/product/project-status.md)) |
| Verificación | **No verificada.** F-09 figura como «Reportada»: la documentación del 2026-12-03 dice que se probó y los scripts no se conservaron. Ningún script de `references/verification-evidence/` (t1…t28) entra en la pestaña `resumen` ni ejecuta `exportar` |
| Aprobación | F-09 marcada «Aprobada: Sí» en `project-status.md`, sin PDR propio. Aplica PDR-003 (cifras reales, nada simulado) |
| Fuente | `references/source-documents/01-crai-reserva-plataforma.txt` (S01) **§13 Dashboard administrativo**, §19 (datos personales), §21 (menú lateral: «Resumen general», «Calendario de reservas»), §23 escenario 12 |
| Código | `references/original-prototype/prototipo-unificado/js/base.js`: `TABS`, `renderAdminTools`, `renderAdminBody`, `dashFiltrar`, `recsFiltro`, `capMin`, `pct`, `periodo`, `hbars`, `vbars`, `bResumen`, `exportar`, `renderGrid(…,true)`, `detalleStaff`, `legend`. `modulos.js`: `esGrupal`, `salasGrupales`. `index.html` línea 11 (SheetJS). `runtime-local.js`: `downloads` |

## Principio

El personal del CRAI mide el uso real de los 63 recursos con indicadores **calculados sobre las reservas registradas**, nunca sobre datos simulados, y se los lleva en Excel o CSV con el mismo periodo y los mismos filtros que ve en pantalla (S01 §13).

## Problema

S01 §13 pide un panel con indicadores actualizados, diez gráficas, siete filtros y exportación a Excel y CSV, «calculados a partir de las reservas reales y no de datos ficticios». No hubo un estado AS-IS: la medición no existía antes de este prototipo, así que esta spec documenta la implementación para poder exigir **equivalencia funcional con diferencia 0** cuando se migre (criterio 3 de [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md#criterios-de-equivalencia-funcional)).

El problema abierto es el contrario: el panel calcula bien, pero **no puede interpretar**. No existen metas institucionales (CSAT objetivo, tasa máxima de inasistencia, utilización mínima), así que no hay semáforos ni umbrales aprobados: Q-012.

## Flujo

```mermaid
flowchart TB
  A["#admin · isStaff()"] --> T{"TABS filtradas por rol()"}
  T -->|superadmin, admin| R["Resumen general (resumen)"]
  T -->|superadmin, admin, atencion| C["Calendario de reservas (calendario)"]
  R --> F["renderAdminTools: desde, hasta, periodo rápido,<br/>piso, categoría, recurso, tipo de usuario, agrupar por"]
  F --> D["dashFiltrar() → reservas del periodo<br/>recsFiltro() → recursos activos del filtro"]
  D --> K["bResumen: 10 indicadores + 8 gráficas<br/>+ salasGrupales(it)"]
  D --> X["exportar('csv' | 'xlsx')"]
  X --> DL["claude.use('downloads').save()"]
  X --> AU["audit('Exportó reservas', …)"]
  C --> G["renderGrid('#sgrid', true): todos los recursos activos"]
  G -->|franja con data-rid| S["detalleStaff: quién reservó, correo, motivo, acciones"]
```

## Requisitos funcionales

Todos IMPLEMENTED en el prototipo, salvo que se indique otra cosa. Las fórmulas se transcriben del código; donde el código no permite deducir una intención, se dice así.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | «Resumen general» (`resumen`) es visible para **superadmin y admin**; «Calendario de reservas» (`calendario`), para **superadmin, admin y atención**. La pestaña por defecto es la primera permitida al rol | S01 §21 | `TABS`, `ALL`/`AD`/`SA`, `renderShell` |
| FR-002 | El conjunto medido son las reservas cuya **fecha de uso** está entre `desde` y `hasta` (comparación de cadenas ISO), filtradas además por piso, categoría, recurso y tipo de usuario. Ningún estado se excluye en este paso | S01 §13 | `dashFiltrar` |
| FR-003 | El conjunto de oferta son los recursos con `activo !== false` que cumplen los filtros de piso, categoría y recurso. El filtro de tipo de usuario no aplica a la oferta | Implementación | `recsFiltro` |
| FR-004 | Periodo por defecto: `hoy − 30` a `hoy + 14`. «Periodo rápido» ofrece Semestre actual (enero–junio si el mes actual es anterior a julio; julio–diciembre en el resto), Año actual y Últimos 30 días | S01 §13 (año y semestre); Implementación (valores) | `S.dash`, `#dP` |
| FR-005 | «Agrupar por» día, semana o mes define la etiqueta de las series temporales: mes → `AAAA-MM`; semana → `Sem MM-DD` del lunes; día → `MM-DD` | S01 §13 | `periodo`, `lunes` |
| FR-006 | Diez indicadores sobre el conjunto filtrado: Total de reservas = `it.length`; **Confirmadas** = `confirmada + en_curso + finalizada`; Pendientes; Canceladas; Rechazadas; **Inasistencias** = solo estado `inasistencia` (no suma `justificada`); Utilización (FR-007); Usuarios únicos = `uid` distintos | S01 §13 | `bResumen`, `cnt` |
| FR-007 | **Utilización** = minutos reservados ÷ minutos habilitados, redondeado a un decimal (ver fórmula abajo). Numerador: reservas con estado en `OCUPA` = `['confirmada','en_curso','finalizada']`. Denominador: por cada día del periodo y cada recurso del filtro cuyo estado sea `activo` (o vacío) y cuyo día de la semana esté en sus `dias`, se suma `cierreMin − aperturaMin` | S01 §13 | `capMin`, `pct`, `ap`, `ci`, `dias` |
| FR-008 | «Disponibles ahora» = recursos activos y en estado `activo` menos los recursos con una reserva `confirmada` o `en_curso` que cubre el minuto actual **de hoy**; «Ocupados ahora» = esos recursos distintos. Ambos se calculan sobre `allItems()` y el catálogo completo: **no respetan los filtros ni el periodo** del panel | Implementación | `bResumen` (`ahora`, `activos`, `ocup`) |
| FR-009 | Ocho gráficas, en este orden: Reservas por día/semana/mes (conteo por periodo); Horarios de mayor ocupación (horas reservadas por hora del día, sumando `BASE/60` por franja de 15 min de las reservas `OCUPA`); Utilización por piso; Utilización por categoría (ambas = minutos usados ÷ minutos habilitados del grupo, en %); Espacios con mayor demanda (**conteo de reservas** por recurso, todos los estados, 8 primeros); Espacios con menor utilización (% por recurso, 8 menores); Reservas por tipo de usuario (`Sin dato` si falta); Cancelaciones e inasistencias por periodo | S01 §13 | `bResumen`, `grp`, `utilR`, `dem`, `tip`, `per`, `hr` |
| FR-010 | La gráfica de cancelaciones muestra en su texto la **tasa de inasistencia**: `inasistencia` ÷ reservas «ya iniciadas», donde el denominador son las reservas del filtro con estado en `confirmada, en_curso, finalizada, inasistencia, justificada` **y** fecha ≤ hoy. El numerador no aplica ese tope de fecha | Implementación | `noShowRate`, `pasadas` |
| FR-011 | Bloque «Salas grupales» dentro del mismo resumen: solicitudes, usuarios que solicitaron, personas declaradas (suma de `personas` de las reservas no canceladas ni rechazadas), reservas utilizadas (con llegada registrada), usuarios que la utilizaron, personas que asistieron (suma de `checkin.asistentes`), tasa de uso = utilizadas ÷ (utilizadas + inasistencias o justificadas), y asistencia frente a lo declarado = asistentes ÷ personas declaradas **solo de las reservas utilizadas**. Si falta el número de asistentes se indica cuántas llegadas lo omiten | BR-035 | `salasGrupales` |
| FR-012 | La sala se reconoce como grupal por el **nombre de su categoría** (`/grupal|en grupo/i`), no por un identificador ni una marca del catálogo | Implementación (sin BR asignada) | `esGrupal` |
| FR-013 | Dos gráficas de salas grupales: declaradas frente a asistentes por sala, y tamaño de los grupos declarados | BR-035 | `salasGrupales` |
| FR-014 | Sin reservas en el periodo, el panel dice «Aún no hay reservas en este periodo» y explica que los indicadores se calculan solo con reservas reales; cada gráfica vacía dice «Sin datos en el periodo.» | S01 §13; PDR-003 | `bResumen`, `hbars`, `vbars` |
| FR-015 | Exportación **CSV** propia: BOM `﻿`, separador coma, todos los valores entre comillas con `""` como escape, fin de línea CRLF, nombre `crai-reservas_{desde}_{hasta}.csv` | S01 §13 | `exportar` |
| FR-016 | Exportación **Excel** con SheetJS (`xlsx` 0.18.5 por CDN con versión fija), una hoja llamada `Reservas`, `bookType:'xlsx'`, entregada como `Uint8Array` | S01 §13; ADR-007 | `exportar`, `index.html:11` |
| FR-017 | Ambas exportaciones comparten las 19 columnas: Código, Fecha, Inicio, Fin, Duración (min), Recurso, Código recurso, Categoría, Ubicación, Piso, Estado, Tipo de usuario, Programa o dependencia, Personas declaradas, Personas que asistieron, Motivo, Creada, Llegada, Salida | Implementación | `exportar` |
| FR-018 | La casilla «Incluir datos personales en la exportación» (apagada por defecto) añade Nombre, Identificación y Correo. Toda exportación queda en auditoría con formato, número de filas y si incluyó datos personales | S01 §19; BR-008 | `#dPers`, `audit('Exportó reservas', …)` |
| FR-019 | Mensajes reales de la exportación: «No hay reservas en el periodo seleccionado.», «Las descargas no están disponibles en esta vista.», «No se pudo cargar el generador de Excel.»; una descarga cancelada por el usuario (`e.code === 'cancelled'`) no muestra aviso | Implementación | `exportar` |
| FR-020 | «Calendario de reservas» es la vista de operación: grilla de **todos** los recursos activos ordenados por código, fecha e intervalo de 15, 30 o 60 minutos, leyenda de los siete estados y, al pulsar una franja ocupada, el detalle con recurso, horario, usuario, identificación, correo, motivo, personas, estado y acciones | S01 §21; BR-003 | `renderGrid('#sgrid',true)`, `legend`, `detalleStaff` |
| FR-021 | El panel **no muestra metas, umbrales ni semáforos** por indicador: no existen metas institucionales (Q-012). Los textos explicativos de las gráficas mencionan cifras de referencia que **no están aprobadas** (ver «Preguntas abiertas») | Q-012 | `chart(…)` en `bResumen` |
| FR-022 | Esta capacidad no recalcula ni duplica los indicadores de experiencia: CSAT, NPS y CES viven en el módulo de experiencia (BR-056), con sus propias funciones (`xKpis`, `xInd` en `modulos.js`) y sus propias specs | PDR-002; BR-056 | Frontera: `bResumen` no invoca `xKpis` ni `xInd` |

Fórmula de utilización, transcrita de `base.js`:

```js
const pct = (a,b) => b ? Math.round(1000*a/b)/10 : 0;           // un decimal; 0 si no hay oferta
const usado = occ.reduce((a,x) => a + (x.fin - x.ini), 0);      // occ = estado ∈ OCUPA
// capMin: por cada fecha f de [desde, hasta] (máximo 400 días) y cada recurso r del filtro
//   si (r.estado === 'activo' || !r.estado) y dias(r).includes(dow(f)) → tot += ci(r) - ap(r)
k = ['Utilización', pct(usado, cap.tot) + '%']
```

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Escala: el personal se suscribe a colecciones completas (`reservas`, `perfiles`) y todos los indicadores se calculan en el cliente sobre `allItems()`, sin paginación ni consultas del lado servidor | IMPLEMENTED con deuda aceptada: R-04 (riesgo bajo con 63 recursos, medio al crecer) |
| NFR-002 | El cálculo de la oferta recorre día a día y se corta a **400 días** (`n<400`): un periodo mayor subestima el denominador sin avisar | IMPLEMENTED; sin mensaje al usuario (deficiencia conocida) |
| NFR-003 | Privacidad: el resumen es **agregado**; los datos personales solo salen con la casilla explícita en la exportación y en el detalle de franja del calendario, ambos dentro de `#admin`. Ninguna vista de usuario muestra quién reservó (BR-008, Ley 1581) | IMPLEMENTED. Control real pendiente del servidor: SEC-04, SEC-06 |
| NFR-004 | Todo dato interpolado en `innerHTML` pasa por `esc()`; los títulos de las barras SVG también | IMPLEMENTED |
| NFR-005 | SheetJS se carga por CDN con versión exacta (ADR-007) y su ausencia degrada con un mensaje, sin romper el panel. **Sin SRI ni CSP** | IMPLEMENTED; SEC-05 abierto |
| NFR-006 | Accesibilidad WCAG 2.1 AA: `role="img"` en los SVG y `<title>` por barra; las barras horizontales incluyen la cifra en texto. **No hay tabla alternativa** a las gráficas ni auditoría automática | PENDING (sin auditoría) |
| NFR-007 | Escritorio 1366 × 900 y celular de 390 px sin desplazamiento horizontal de la página | No verificado para esta pantalla |
| NFR-008 | Equivalencia funcional: una implementación futura debe reproducir estos indicadores con **diferencia 0** sobre el mismo conjunto de datos | Exigencia PENDING (criterio 3 de `migration-strategy.md`); hoy sin prueba |
| NFR-009 | Toda lectura y escritura pasa por la frontera `claude.use('db'|'downloads')`; la descarga nunca se arma con `localStorage` | IMPLEMENTED (ADR-003) |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-003 | Prioridad de estados de franja | `renderGrid('#sgrid',true)` y la leyenda del calendario |
| BR-005 | La ocupación vive en `ocupacion/{recursoId}__{fecha}` | Suscripción de la fecha del calendario (`subOcup`) |
| BR-008 | La vista pública nunca dice quién reservó | Frontera: `detalleStaff` y la casilla de datos personales existen **solo** en `#admin` |
| BR-030 | Código `CR-AAMMDD-XXXXX` | Columna «Código» de la exportación y detalle de franja |
| BR-034 | La inasistencia la registra el personal, no es automática | El indicador «Inasistencias» solo cuenta lo que ya se procesó |
| BR-035 | Salas en grupo: personas declaradas frente a asistentes registrados | `salasGrupales` (FR-011, FR-013) |
| BR-056 | CSAT, NPS y CES | **Fuera de esta spec**: ver `009-survey-engine` |

## Dependencias con otros módulos

- `bResumen` (en `base.js`) **llama a `salasGrupales`, definida en `modulos.js`**, sin comprobar que exista: el resumen depende del orden de carga (R-05) y la base depende de un módulo, al revés de ADR-005.
- `exportar` depende de `S.downloads` (`claude.use('downloads')`, ADR-003) y de `window.XLSX` (ADR-007).
- El calendario reutiliza `renderGrid` con `staff = true` y `S.f` (fecha e intervalo compartidos con la vista pública).
- `audit` y la pestaña Auditoría registran la exportación.

## Fuera de alcance

Las cuatro specs siguientes se redactan en la misma tanda que esta; se citan por carpeta para no dejar enlaces rotos mientras no existan sus archivos.

- Indicadores de experiencia CSAT, NPS y CES → `specs/009-survey-engine/` (BR-056).
- Informes PDF, Excel y CSV del módulo de experiencia y sus filtros por catálogos vigentes → `specs/012-experience-reports/` (PDR-019).
- Panel «Resultados de experiencia - Reservas CRAI» → `specs/013-reservation-experience-survey/`.
- Catálogo, roles y demás pestañas de administración → `specs/007-administration-catalog/`.
- Vistas de semana y mes del calendario (pendientes de F-01), festivos y cierres (BR-002), plano interactivo (F-22).
- Metas, semáforos y alertas por indicador: bloqueados por Q-012.

## Supuestos

- **A1.** «Confirmadas» se entiende como «reservas que llegaron a ocupar el espacio», por eso suma `confirmada`, `en_curso` y `finalizada`. El código no lo documenta; es la lectura más coherente con `OCUPA`. Reversible.
- **A2.** «Espacios con mayor demanda» cuenta solicitudes (todos los estados) a propósito, para distinguir demanda de uso efectivo, que ya mide la utilización.
- **A3.** El periodo por defecto incluye 14 días futuros porque el panel también sirve para ver lo que viene; el efecto sobre la utilización se registra abajo como pregunta.

## Preguntas abiertas de esta spec

1. **Q-012** (metas institucionales). Mientras siga abierta, no se agregan semáforos ni umbrales. Además, los textos explicativos ya incrustados en `bResumen` citan cifras de referencia sin aprobación: «Un piso por debajo de 30 % sugiere redistribuir…» y «Por encima de 15 % conviene endurecer la tolerancia o aplicar sanciones». **PENDIENTE (sin Q asignada):** decidir si esos textos se conservan, se aprueban como meta o se retiran.
2. **PENDIENTE (sin Q asignada):** el denominador de la utilización incluye los días **futuros** del periodo (por defecto 14), mientras el numerador solo puede contener reservas ya hechas. ¿Debe la utilización limitarse a `fecha ≤ hoy`?
3. **PENDIENTE (sin Q asignada):** «Disponibles ahora» y «Ocupados ahora» ignoran los filtros y el periodo (FR-008). ¿Deben respetarlos o declararse explícitamente como indicadores «en vivo» del CRAI completo?
4. **PENDIENTE (sin Q asignada):** las etiquetas de día y semana omiten el año (`MM-DD`), así que un periodo que cruce dos años colapsa dos fechas en la misma barra.
5. **PENDIENTE (sin Q asignada):** ¿el rol **analista** debe entrar a «Resumen general»? Hoy `TABS` lo restringe a superadmin y admin, mientras `product-context.md` le atribuye «Dashboards e informes».
6. **PENDIENTE (sin Q asignada):** S01 §13 pide «Total de usuarios»; el prototipo muestra «Usuarios únicos» del periodo. Confirmar cuál se quiere.
