# Spec 012 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://`, con Playwright (Chromium), CDN y fuentes bloqueadas, escritorio de 1366 × 900 e iPhone 13. jsPDF 2.5.1 y jsPDF-AutoTable 3.8.2 se sirven desde `vend/node_modules` interceptando `cdnjs` (como en t24); SheetJS 0.18.5 requiere el mismo tratamiento. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real y datos ficticios de la demo, rotulados como tales. Nunca datos personales reales.
>
> Selectores reales verificados en el código:
> - navegación: `#snav button[data-t="xinformes"]`, `.demobar button[data-v="admin"]`;
> - filtros: `#xdD`, `#xdH`, `#xdP`, `#xdT`, `#xdPr`, `#xdF`, `#xdDep`, `#xdC`, `#xdS`, `#xdE`;
> - informes: `#xiTipo`, `[data-fmt="pdf"]`, `[data-fmt="xlsx"]`, `[data-fmt="csv"]`;
> - estado y funciones expuestas: `S.x.d`, `S.x.inf.tipo`, `S.downloads`, `xRange`, `xReporte`, `xPDF`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001, AC-002 | Entrar como administración (`.demobar button[data-v="admin"]`), ir a `#admin` y pulsar `#snav button[data-t="xinformes"]` | Se pinta la barra de filtros y `#xiTipo` con 12 opciones (ejecutivo, 1 a 10 y 11 de mantenimiento); existen los tres botones `[data-fmt]` | t22, t24 |
| TC-002 | AC-003, AC-004 | Con `#xiTipo` en «Informe ejecutivo», leer la vista previa | Siete encabezados `h3.sec` en el orden de S02 §13; ninguna tabla supera 50 filas | `informe-pdf-pagina1.png` (PDF) |
| TC-003 | AC-005 | Elegir «Año actual» en `#xdP` | `S.x.d.desde = AAAA-01-01`, `S.x.d.hasta = hoy()`, `#xdD` y `#xdH` actualizados | t22, t24 |
| TC-004 | AC-006 | Leer `xRange(S.x.d.desde, S.x.d.hasta)`; elegir «Sala de estudio en grupo» en `#xdS`; volver a leerlo | `R`, `K` y `V` disminuyen o se mantienen, nunca aumentan, y solo contienen registros de ese servicio | t22 |
| TC-005 | AC-007 | Contar opciones y `optgroup` de `#xdPr` y `#xdF` | `#xdPr`: 98 opciones en 4 `optgroup` (Pregrado y tecnologías, Especializaciones, Maestrías, Doctorados); `#xdF`: las 6 facultades vigentes, incluido «Instituto de Idiomas» | t22 |
| TC-006 | AC-008 | Registrar una respuesta ficticia con un programa que no está en el catálogo vigente; recargar la pestaña | Ese programa aparece en el `optgroup` «Otros registros (histórico)» de `#xdPr` y, al seleccionarlo, `xRange` devuelve esa respuesta | t22 (lista los `optgroup` existentes) |
| TC-007 | AC-009 | Marcar un servicio como `activo:false` desde «Servicios evaluables»; volver a «Informes» | El servicio pasa al `optgroup` «Ya no se ofrecen (histórico)» de `#xdS` solo si tiene registros; los vigentes siguen agrupados por categoría | t22 (parcial) |
| TC-008 | AC-010 | Guardar una respuesta ficticia con `perfil.facultad = 'Ingeniería'`; filtrar `#xdF` por «Facultad de Ingeniería y Ciencias Básicas» | `xRange` la incluye (`facCanon('Ingeniería')` devuelve la facultad vigente) | t22, t23 |
| TC-009 | AC-011, AC-012, AC-013 | Fijar `#xdPr` = «Ingeniería Informática», `#xdF` = «Facultad de Ingeniería y Ciencias Básicas», `#xdDep` = «Vicerrectoría Académica»; sustituir `S.downloads` por un doble que capture el `ArrayBuffer`; pulsar `[data-fmt="pdf"]` | El PDF contiene los tres nombres completos en el encabezado, repartidos en varias líneas dentro del margen; `S.x.d.prog` y `S.x.d.fac` vuelven a su valor; el pie dice «Página 1 de N · Datos agregados, sin información personal» | t24 + `informe-pdf-pagina1.png` |
| TC-010 | AC-014 | Fijar un periodo sin datos (por ejemplo, un año anterior) y descargar el PDF | Cada tabla imprime «Sin datos en el periodo»; no hay páginas en blanco | `informe-pdf-pagina1.png` |
| TC-011 | AC-015 | Pulsar `[data-fmt="xlsx"]` con el informe «8. Informe de casos resueltos y pendientes» | `filename = crai-casos_<desde>_<hasta>.xlsx`; una hoja por tabla, nombres distintos y de 28 caracteres o menos | — |
| TC-012 | AC-016 | Pulsar `[data-fmt="csv"]` con el informe ejecutivo | El texto empieza con el BOM `﻿`, la primera tabla se llama «Resumen ejecutivo» con una fila por sección y los bloques se separan con una línea en blanco | — |
| TC-013 | AC-017, AC-019 | Capturar `S.downloads.save` y la colección de auditoría; descargar cualquier informe | `save` recibe `{filename, data}`; la auditoría registra «Descargó informe» con el título y el formato | t24 (solo `save`) |
| TC-014 | AC-018 | Bloquear `cdnjs` sin servir jsPDF ni SheetJS; pulsar `[data-fmt="pdf"]` y `[data-fmt="xlsx"]` | Mensajes «No se pudo cargar el generador de PDF.» y «No se pudo cargar el generador de Excel.»; `S.downloads.save` no se llama | — |
| TC-015 | AC-020 | Filtrar por un programa sin respuestas en el periodo y descargar el informe ejecutivo | **Esperado tras corregir Q-017:** «Análisis de comentarios» dice que no hay comentarios con esos filtros. **Comportamiento actual:** cuenta todos los comentarios de la base en el rango de fechas | t24 + `informe-pdf-pagina1.png` (falla reproducida) |
| TC-016 | AC-021 | Descargar en los tres formatos los informes 7, 8 y 9 y revisar el contenido | **Esperado:** ningún dato atribuible a una persona, o un rótulo que advierta qué contiene. **Actual:** radicados (`casosT`) y nombres de responsables (informe de planes) | — |
| TC-017 | AC-022 | Filtrar por un programa con una sola respuesta y descargar el informe 4 | **Esperado tras decidir el umbral:** el grupo con `n` por debajo del mínimo no se publica o se agrupa | — |
| TC-018 | AC-023 | Repetir TC-004 sobre la plataforma (sin datos de demo) | Las cifras coinciden con los registros reales; no aparece ningún valor de ejemplo | — |

## Regresión

TC-001, TC-003, TC-004, TC-005, TC-008 y TC-009 cubren el escenario 13 de la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos): «Filtros de informes por programa, facultad y servicio, y PDF con nombres completos». TC-007 toca además el escenario 14 (una categoría nueva aparece sin cambiar código). TC-015 queda como prueba de no regresión del defecto Q-017 mientras siga abierto.
