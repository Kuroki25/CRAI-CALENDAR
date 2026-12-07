# Spec 012 · Informes de experiencia del usuario en PDF, Excel y CSV

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED en el prototipo (F-14 de [../../docs/product/project-status.md](../../docs/product/project-status.md)); filtros y PDF corregidos el 2026-12-04 |
| Verificación | VERIFIED (prototipo) para los AC marcados en [acceptance-criteria.md](acceptance-criteria.md), con t22, t23 y t24 de `references/verification-evidence/`. Capturas: `references/screenshots/estado-actual/informe-pdf-pagina1.png` (PDF del informe ejecutivo) e `informes-filtros.png` (la misma barra de filtros, vista en la pestaña «Dashboard de experiencia») |
| Aprobación | PDR-019 APPROVED (instrucción «corregir» del 2026-12-04). El contenido de los 11 informes no tiene aprobación institucional formal |
| Fuente | `references/source-documents/02-estadisticas-experiencia-usuario.txt` (S02) **§13 Informes y exportaciones**, §14 (roles), §15 (resultados agregados y auditoría), §18 (escenarios 17 y 18); PDR-019 |
| Código | `js/modulos.js`: `XINFORMES`, `xReporte`, `xDescargar`, `xSave`, `xPDF`, `xbInformes`, `xFiltrosHTML`, `xBindFiltros`, `xRange`, `xRepMantenimiento`, `tbl` (de `base.js`). `js/perfil-encuesta.js`: `selProgramas`, `selFacultades`, `selCategorias`, `selServicios`, `facCanon`, `etiquetaFiltro` y los envoltorios de `xFiltrosHTML`, `xBindFiltros`, `xRange` y `xPDF`. `index.html` líneas 11 a 13 (CDN) |

## Principio

El personal del CRAI se lleva, en PDF, Excel o CSV, **exactamente lo que ve en pantalla** para el periodo y los filtros elegidos, con los catálogos vigentes y sin perder las respuestas antiguas.

## Problema

S02 §13 pide once informes descargables en tres formatos y un informe ejecutivo narrativo. La implementación inicial los generaba, pero los filtros se armaban con los **valores encontrados en los registros**: `xFiltrosHTML` construía «Programa» y «Facultad» con `xUsuarios()`, `xResp()` y `C('programas')`, de modo que la lista mezclaba nombres antiguos, abreviados y mal escritos, y un programa vigente sin respuestas no aparecía. Además, el PDF imprimía en el encabezado la **clave normalizada** del filtro (`S.x.d.prog` y `S.x.d.fac` son valores pasados por `xn`/`xnF`, en minúscula y sin tildes) y el encabezado podía desbordarse.

El 2026-12-04 la usuaria pidió «corregir». La corrección (PDR-019) se implementó **por envoltura**, sin tocar `modulos.js` (ADR-005): `perfil-encuesta.js` reemplaza los cuatro `<select>` con `cambiaSel` y envuelve `xRange` y `xPDF`.

Por qué importa conservar lo histórico: un programa que ya no se ofrece o un servicio retirado siguen teniendo respuestas, casos y reservas en la base. Si desaparecieran del filtro, esas respuestas quedarían fuera de todo informe y los totales por programa o por servicio no cuadrarían con el total general. Por eso lo vigente se lista primero y lo que ya no se ofrece se agrupa aparte, rotulado.

Queda **un defecto abierto**: el «Análisis de comentarios» del informe ejecutivo filtra solo por fecha (Q-017, U-08). En `informe-pdf-pagina1.png` el informe declara 0 encuestas completas para el programa filtrado y, en la misma página, «Se analizaron 252 comentarios»: la cifra corresponde a toda la base y puede inducir a error.

## Flujo

```mermaid
flowchart TB
  A["#admin · pestaña xinformes<br/>roles XAN: superadmin, admin, analista"] --> F["xFiltrosHTML(false) + envoltorios:<br/>fechas · periodo rápido · tipo · programa ·<br/>facultad · dependencia · categoría · servicio · encuesta"]
  F --> B["xBindFiltros → S.x.d → renderAdminBody()"]
  B --> R["xReporte(tipo) sobre xRange(desde, hasta)<br/>→ {titulo, bloques: h | texto | tabla}"]
  R --> V["xbInformes: vista previa (tbl, 50 filas por tabla)"]
  R --> D{"xDescargar(tipo, fmt)"}
  D -->|pdf| P["xPDF → jsPDF 2.5.1 + AutoTable 3.8.2"]
  D -->|xlsx| X["xSave → SheetJS 0.18.5, una hoja por tabla"]
  D -->|csv| C["xSave → CSV propio con BOM y CRLF"]
  P --> S["S.downloads.save() · claude.use('downloads')"]
  X --> S
  C --> S
  S --> AU["audit('Descargó informe', …)"]
```

## Requisitos funcionales

Todos con estado IMPLEMENTED (prototipo), salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | La pestaña «Informes» vive dentro de Administración › Experiencia del usuario y solo la ven los roles superadmin, admin y analista | S02 §14 | `TABS.push(['xinformes','Informes',XAN,'exp'])` |
| FR-002 | El selector ofrece los 10 informes de S02 §13, el informe ejecutivo y un informe 11 de mantenimiento de equipos | S02 §13 | `XINFORMES`, `XINFORMES.push`, `#xiTipo` |
| FR-003 | El informe ejecutivo tiene las siete secciones pedidas: Resumen general, Resultados, Fortalezas, Oportunidades de mejora, Análisis de comentarios, Plan de acción y Conclusiones | S02 §13 | `xReporte` (`tipo==='ejecutivo'`), `H`, `P` |
| FR-004 | Antes de descargar se ve una vista previa del informe en pantalla, con un máximo de 50 filas por tabla | Implementación | `xbInformes`, `tbl` |
| FR-005 | El periodo se elige con «Desde», «Hasta» y «Periodo rápido» (año actual, semestre 1, semestre 2, últimos 30 días) | S02 §13 | `xFiltrosHTML`, `xBindFiltros` (`#xdD`, `#xdH`, `#xdP`) |
| FR-006 | Los filtros de tipo de usuario, programa, facultad, dependencia, categoría, servicio y encuesta se aplican a respuestas, casos y reservas del periodo antes de calcular cualquier cifra | S02 §18 (escenario 18); PDR-019 | `xRange`, envoltorios de `xRange` |
| FR-007 | «Programa» lista los 98 programas del catálogo vigente agrupados por nivel y «Facultad / Instituto de Idiomas», las 6 opciones vigentes, estén o no presentes en los registros | PDR-019 | `selProgramas`, `selFacultades`, `CAT.programas`, `CAT.facultades` |
| FR-008 | Los valores que ya no están vigentes **no desaparecen**: se agrupan en «Otros registros (histórico)» (programa y facultad) y «Ya no se ofrecen (histórico)» (categoría y servicio), y solo se listan si aparecen en algún registro o están seleccionados | PDR-019 | `selProgramas`, `selFacultades`, `selCategorias`, `selServicios`, `vigente` |
| FR-009 | «Servicio» agrupa los servicios vigentes bajo su categoría vigente y deja en «Otros servicios» los que no tienen categoría vigente | PDR-019 | `selServicios` |
| FR-010 | Al filtrar por una facultad vigente, la comparación usa el **nombre canónico**: los registros con nombres cortos o antiguos (y los que solo tienen programa) se llevan a una de las 6 facultades antes de comparar | PDR-019 | envoltorio de `xRange`, `facCanon`, `xFac`, `facMatch` |
| FR-011 | El PDF imprime en el encabezado los **nombres completos** de programa, facultad y dependencia, no la clave normalizada, tomándolos de la opción seleccionada | PDR-019 (CONV-2026-12-04, «corregir») | envoltorio de `xPDF`, `etiquetaFiltro` |
| FR-012 | El encabezado del PDF **no se desborda**: el texto se parte al ancho de la página y el contenido arranca más abajo según el número de líneas | PDR-019 | `xPDF` (`splitTextToSize(…, W-80)`, `y=100+(encab.length-1)*12`) |
| FR-013 | El PDF lleva la franja vinotinto con el nombre del CRAI y el título, el periodo, los filtros, la fecha de generación, tablas con encabezado vinotinto y un pie «Página N de M · Datos agregados, sin información personal» | Implementación; S02 §15 | `xPDF`, `doc.autoTable` |
| FR-014 | El Excel crea una hoja por tabla, con el nombre saneado a 28 caracteres y sin repetirse; si no hay tablas, genera una hoja «Informe» con «Sin datos» | Implementación | `xSave` (`fmt==='xlsx'`) |
| FR-015 | El CSV se genera sin librería: BOM UTF-8, separador de líneas CRLF, todos los campos entre comillas dobles y un bloque por tabla separado por una línea en blanco | Implementación | `xSave` (`fmt==='csv'`) |
| FR-016 | En Excel y CSV, el informe ejecutivo antepone la hoja «Resumen ejecutivo» con el texto narrativo por sección, que en PDF va como párrafos | Implementación | `xDescargar` |
| FR-017 | El archivo se llama `crai-<tipo>_<desde>_<hasta>` con la extensión del formato | Implementación | `xSave` |
| FR-018 | La entrega del archivo pasa por `S.downloads` (`claude.use('downloads')`, ADR-003). Sin esa capacidad se avisa «Las descargas no están disponibles en esta vista.» y cancelar la descarga no muestra error | ADR-003 | `xSave`, `base.js` (`use('downloads')`) |
| FR-019 | Los generadores son librerías de CDN con versión fija: jsPDF 2.5.1 y jsPDF-AutoTable 3.8.2 para PDF, SheetJS xlsx 0.18.5 para Excel. Si no cargan, se avisa y **no** se produce archivo | ADR-007 | `index.html` 11-13, `xSave` (`window.jspdf`, `window.XLSX`) |
| FR-020 | Cada descarga queda registrada en la auditoría con el título del informe y el formato | S02 §15 | `xDescargar` → `audit('Descargó informe', …)` |
| FR-021 | Una tabla sin filas se imprime con «Sin datos en el periodo» en lugar de omitirse | Implementación | `xPDF`, `xbInformes` |
| FR-022 | **PENDING (defecto abierto).** El «Análisis de comentarios» del informe ejecutivo debe respetar los filtros del informe. Hoy `xComentarios()` recorre todas las respuestas y casos y el ejecutivo solo los acota por fecha, así que la cifra de comentarios no corresponde al resto del informe | Q-017, U-08 | `xComentarios` (lee `S.x.d` y no lo usa), `xReporte` (`coms`) |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Los informes son agregados y el PDF no imprime comentarios literales ni nombres de usuarios (Ley 1581, constitución art. 7) | IMPLEMENTED para los informes 1 a 6, 10, 11 y el ejecutivo. **PENDIENTE (sin Q asignada)**: los informes 7 y 8 exportan el radicado de cada caso y el 9 exporta el nombre del responsable de cada acción, mientras el pie afirma «sin información personal» |
| NFR-002 | Ningún corte debe permitir reidentificar a una persona | **PENDIENTE (sin Q asignada)**: no hay umbral mínimo de respuestas por grupo; `xGrupo` publica filas con `n=1` y el cruce programa + tipo de usuario + periodo puede señalar a una sola persona |
| NFR-003 | Sin datos simulados: toda cifra sale de respuestas, casos y reservas registrados; los datos ficticios solo en la demo | IMPLEMENTED (PDR-003, ADR-010) |
| NFR-004 | Acceso por rol: la pestaña se oculta a quien no sea superadmin, admin o analista | IMPLEMENTED en el cliente. Autorización en el servidor PENDING (SEC-04) |
| NFR-005 | Los scripts externos vienen de CDN con versión exacta | IMPLEMENTED. Sin SRI ni CSP (SEC-05) |
| NFR-006 | La vista previa escapa todo dato con `esc()` | IMPLEMENTED (`xbInformes`, `tbl`) |
| NFR-007 | Identidad: franja y encabezados de tabla en vinotinto `#7B1C34` (`[123,28,52]`) | IMPLEMENTED |
| NFR-008 | Tiempo de generación y tamaño máximo de un informe | Sin métrica definida (PENDING) |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica |
|---|---|---|
| BR-008 | No exponer quién usó un recurso | Los informes agregan por servicio, programa y tipo; ver NFR-001 |
| BR-050 | Los seis tipos de caso | Columna «Tipo» de los informes 7 y 8 (`CASO_TIPOS`) |
| BR-051 | Radicado `CRAI-AAAA-NNNNN` | Columna «Radicado» de `casosT` |
| BR-052 | Los nueve estados del caso | «Por estado» del informe 8 (`CASO_EST`) |
| BR-054 | Escalamiento en 3 niveles, **sin plazos definidos** | «Vencidos» y «superaron su tiempo objetivo» salen de `xVencido`, que devuelve `false` mientras `niveles[].horas` esté vacío (Q-011) |
| BR-056 | Fórmulas de CSAT, NPS y CES | Se consumen desde `xInd`; esta spec no las define |
| BR-057 | La clasificación de comentarios es por palabras clave y es una sugerencia | Texto del «Análisis de comentarios» |
| BR-059 | Un solo perfil con un campo por tipo de usuario | Origen de `perfil.programa`, `facultad` y `dependencia` que alimentan los filtros |

## Dependencias con otros módulos

- `base.js`: `TABS`, `renderAdminBody`, `tbl`, `audit`, `S.downloads`, `allItems`.
- `modulos.js`: `xRange`, `xInd`, `xGrupo`, `xCasosInd`, `xComentarios`, `xServNom`, `XDEF`, `C('planes')`.
- `perfil-encuesta.js` debe cargarse **después** de `modulos.js`: sus envoltorios de `xFiltrosHTML`, `xBindFiltros`, `xRange` y `xPDF` son los que implementan PDR-019 (R-05, orden de carga).
- Catálogos: `servicios`, `servCategorias`, `programas`, `tiposUsuario`, `encuestas` y el `CAT` incrustado en `perfil-encuesta.js` (TD-001, ADR-009).

## Fuera de alcance

- Fórmulas de CSAT, NPS y CES y clasificación de respuestas abiertas → spec `009-survey-engine` (BR-056, BR-057).
- Resumen y exportación del módulo de reservas → [../008-reservation-analytics/spec.md](../008-reservation-analytics/spec.md).
- Panel «Resultados de experiencia - Reservas CRAI» → spec `013-reservation-experience-survey`.
- Resultados y exportación de la encuesta general → spec `014-general-survey`.
- Campo dinámico de perfil y catálogos de programas, facultades y dependencias → specs `015-unified-profile` y `021-catalog-single-source`.
- Metas e interpretación de los indicadores (Q-012) y el envío de informes por correo.

## Supuestos

- **A1.** «Catálogo vigente» es el `CAT` de `perfil-encuesta.js` para programas y facultades, y `activo !== false && !eliminado` para servicios y categorías (`vigente`).
- **A2.** Un valor histórico solo se ofrece si aparece en algún registro o está seleccionado; así la lista no crece sin motivo.
- **A3.** El informe 11 de mantenimiento se considera parte de esta capacidad porque comparte selector, filtros y formatos, aunque no figura en S02 §13.
- **A4.** El filtro «Dependencia» (`#xdDep`) se añadió con el perfil dinámico y se integra en el mismo encabezado del PDF, junto a la facultad.

## Preguntas abiertas de esta spec

- **Q-017** (FR-022, U-08): ¿el «Análisis de comentarios» del PDF debe respetar los filtros del informe?
- **Q-011** (BR-054): sin tiempos objetivo, «Vencidos» siempre es 0 en los informes 7 y 8.
- **Q-020** (TD-001): 98 programas del `CAT` frente a los 75 de la colección `programas`; y `FACS` (4 facultades, `modulos.js`) frente a `CAT.facultades` (6).
- **PENDIENTE (sin Q asignada)**: radicados y nombres de responsables en informes rotulados «sin información personal» (NFR-001) y ausencia de umbral mínimo por grupo (NFR-002).
