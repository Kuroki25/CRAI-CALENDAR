# Spec 009 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local por `file://` (`references/original-prototype/paquete-CRAI-Reserva-UAO/plataforma/index.html` y `…/demo/index.html`) o el prototipo modular servido con `python3 -m http.server 8765`, con Playwright (Chromium), CDN y fuentes bloqueadas (`googleapis|gstatic|cdnjs`), escritorio de 1366 × 900 e iPhone 13. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real de 11 encuestas y 45 servicios, y datos **ficticios** de la demo (personas, respuestas y casos generados por `demoGenerar`). Nunca datos personales reales. Los comentarios de ejemplo de este documento son ficticios.
>
> **Nota:** los casos de administración requieren rol `superadmin` o `admin`; en la demo se cambia con la barra «Viendo como…».
>
> Selectores reales verificados en `modulos.js` (grep):
> - portal: `#xenc`, `#xsurvey`, `#xin`, `#xie`, `#xiS`, `#xiN`, `#xiC`, `#xiM`, `#xiT`, `#xiP`, `#xiF`, `#xiSe`, `#xiL`, `#xiGo`;
> - preguntas: `#xqf`, `#xqe`, `#xqGo`, `.xq`, `[data-q]`, `.xsec`, `.opts`, `.scale`, `.scale.stars`, `.ends`;
> - lista de encuestas: `#xetools`, `#xeNew`, `[data-ee]`, `[data-er]`, `[data-ed2]`, `[data-ep]`, `[data-ec]`, `[data-ex]`, `[data-eq]`, `#eqr`, `#dlg`;
> - editor: `#xeBack`, `#xeSave`, `#xeMsg`, `#xeAddS`, `#xeAddQ`, `#xeNT`, `.xqe`, `[data-g]`, `[data-gl]`, `[data-s]`, `[data-sx]`, `[data-k]`, `[data-i]`, `[data-up]`, `[data-dn]`, `[data-qx]`;
> - resultados: `#xrB`, `#xrS`, `.kpis`, `.kpi`, `.charts`, `.chart`;
> - filtros del periodo: `#xdD`, `#xdH`, `#xdP`, `#xdT`, `#xdPr`, `#xdF`, `#xdC`, `#xdS`, `#xdE`, `#xdCo`, `#xdCD`, `#xdCH`;
> - respuestas abiertas: `#xkq`, `#xks`, `#xkt`, `#xkS`, `[data-kt]`, `[data-ks]`, `[data-kc]`;
> - servicios evaluables: `.cat-sec`, `[data-new]`, `[data-ed]`, y la lista `#xcS` del formulario de solicitudes.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Abrir administración, pestaña «Encuestas»; leer la tabla y `C('encuestas')` | 11 filas; 10 con la marca «Plantilla»; 2 con «Publicada» (`enc-general`, `enc-fin-reserva`); 9 «Borrador»; cada fila dice «N preguntas · Confidencial» | — |
| TC-002 | AC-002 | Cargar la página como usuario sin edición; comprobar `S.x.resp`, `S.x.casos` y `S.x.clasif` | Quedan vacíos; `S.x.respMias` tiene solo las respuestas propias | — |
| TC-003 | AC-003 | Fijar `fin` de una encuesta publicada en ayer; abrir `#experiencia` como usuario y luego su `#encuesta-<id>` como personal | No figura en `#xenc`; en administración aparece «Fuera de fechas»; el personal ve el aviso «Vista previa del equipo CRAI…» | — |
| TC-004 | AC-004 | Crear una encuesta con `#xeNew`, guardarla con una pregunta desactivada y pulsar `[data-ep]`; luego activar la pregunta, quitar los servicios y repetir | Aparece «Agrega al menos una pregunta activa antes de publicar.» y después «Asocia al menos un servicio antes de publicar.»; `estado` sigue en `borrador` | — |
| TC-005 | AC-005 | Pulsar `[data-ex]` sobre una encuesta con respuestas y confirmar; recargar y revisar los indicadores del periodo | El documento queda `eliminado:true`, `estado:'cerrada'`; no aparece en `#xenc`; el número de encuestas completas del periodo no cambia | — |
| TC-006 | AC-006 | Pulsar `[data-ed2]` sobre `enc-espacios` | Aparece «Encuesta duplicada como borrador.»; hay una fila nueva «… (copia)» en «Borrador», sin respuestas; `enc-espacios` sin cambios | — |
| TC-007 | AC-007 | Con `cfg/experiencia.urlPublica` vacía, pulsar `[data-eq]`; configurarla y repetir | Primero un mensaje de error que pide configurar la URL pública; después el campo con `…#encuesta-<id>` y el QR en `#eqr` | — |
| TC-008 | AC-008 | Guardar en `enc-espacios` `poblacion:['t-est']` y publicarla; abrir `#experiencia` con perfil Profesor y luego con perfil Estudiante | No aparece con Profesor; sí con Estudiante. Con `poblacion` vacía aparece en los dos casos | — |
| TC-009 | AC-009 | Abrir `#encuesta-enc-general`; pulsar `#xiGo` sin elegir `#xiS` ni marcar `#xiL` | `#xie` lista «Selecciona el servicio que vas a evaluar.» y «Debes autorizar el tratamiento de datos.»; no se crea ningún documento en `respuestas/{uid}` | — |
| TC-010 | AC-010 | Completar «Antes de comenzar» de una encuesta confidencial y leer el registro creado | No existen `#xiN`, `#xiC` ni `#xiM` en el formulario; el registro tiene `identificado:false` y no tiene la clave `datos` | — |
| TC-011 | AC-011 | Crear una encuesta con una pregunta de cada tipo de `#xeNT`, publicarla y responderla | Cada `.xq` muestra las opciones del tipo; la de `nps` incluye `.ends` con «0 Nada probable» y «10 Muy probable»; la de `estrellas` usa `.scale.stars`; `abierta` es `input` y `larga` es `textarea` | — |
| TC-012 | AC-012 | Responder `#encuesta-enc-general` (10 secciones) y comparar el orden con `xOrdered(e)` | Las preguntas sin sección se muestran antes de la primera `.xsec`; luego cada sección en el orden de `e.secciones` | — |
| TC-013 | AC-013 | En una encuesta con pregunta `servicio` y una condicional sobre Regular/Malo/Muy malo: marcar «Bueno», luego «Malo» | Con «Bueno» la `.xq` condicional tiene `hidden`; con «Malo» se muestra sin recargar y su respuesta se guarda | — |
| TC-014 | AC-014 | Con una pregunta obligatoria condicional: enviar con la condición no cumplida; luego cumplirla y enviar sin responderla | Primero se envía y queda `completa:true`; después `#xqe` muestra «Responde las preguntas obligatorias: …» con el texto de la pregunta y no se guarda | — |
| TC-015 | AC-015 | Pulsar `#xiGo`, leer `respuestas/{uid}`; enviar con `#xqGo` y leer de nuevo; abrir «Resultados» | Tras `#xiGo`: `iniciada` y `completa:false`. Tras `#xqGo`: `respuestas`, `completa:true` y `finalizada`. En `.kpis`, «Tasa de respuesta» = completadas ÷ iniciadas × 100 | — |
| TC-016 | AC-016 | En `#xeSave`, probar las seis condiciones: título vacío, sin preguntas, pregunta sin texto, selección con una opción, condición sin valores, `fin` < `inicio` | En cada caso `#xeMsg` muestra el motivo y el documento no se escribe | — |
| TC-017 | AC-017 | Abrir `enc-fin-reserva` con respuestas existentes; agregar una pregunta con `#xeAddQ` y guardar; comparar los `id` antes y después | La pregunta nueva tiene un `id` que no existía; los `id` anteriores no cambian; las respuestas previas siguen apuntando a sus preguntas; `versionPreguntas` identifica la definición vigente | — |
| TC-018 | AC-018 | Reactivar `sc-coe` y `s-capbd` en los datos guardados, recargar y leer los `optgroup` de `#xcS`; luego revisar `.cat-sec` en «Servicios evaluables» | `#xcS` solo lista categorías y servicios activos; «Comunicación oral y escrita» no aparece para el usuario y en administración se rotula «(inactiva)»; ningún documento se borró | **t5** (prototipo con `localStorage` preexistente), **t6** y **t7** (paquete `plataforma` y `demo`) |
| TC-019 | AC-019 | Unitaria: `xInd` sobre 10 respuestas con una pregunta `csat` (siete con 4 o 5); repetir con `positivos:[5]` en la pregunta | `csat.pct` = 70; con `positivos:[5]` el porcentaje baja al número de respuestas con 5 | — |
| TC-020 | AC-020 | Unitaria: `xInd` sobre respuestas `nps` con valores 6, 7, 8, 9, 10 | `nps.p` = 2, `nps.pa` = 2, `nps.d` = 1, `nps.n` = 5, `nps.score` = 20 | — |
| TC-021 | AC-021 | Unitaria: `xInd` con una pregunta `ces` de `escala:7` y respuesta 7; y con una pregunta `servicio` con `na` respondida «No aplica» | `ces.avg` = 5 y `ces.facil` = 1; la respuesta «No aplica» no altera `csat.val` ni ningún contador | — |
| TC-022 | AC-022 | Fijar `#xdD` y `#xdH` en un rango sin respuestas; luego marcar `#xdCo` con `#xdCD` y `#xdCH` de un rango con datos | Los `.kpi` de CSAT, NPS y CES muestran «—»; la tabla de comparación lista los 13 indicadores con el valor de cada periodo y la variación | — |
| TC-023 | AC-023 | Unitaria: `xClasificar('El computador estaba muy lento y no cargaba el navegador', 2)` y `xClasificar('Todo bien', null)` | Primero `{tema:'Recursos tecnológicos', sent:'mejora'}`; segundo, tema «Otras observaciones» | — |
| TC-024 | AC-024 | En «Respuestas abiertas», cambiar `[data-kt]` de una fila, pulsar `[data-kc]`, recargar | Aparece «Clasificación revisada.»; `clasificacion/comentarios` guarda `{tema, sent, por, t}`; al recargar la fila muestra el tema elegido y «Revisado» | — |
| TC-025 | AC-025 | Pulsar `[data-er]` sobre `enc-general`; cambiar `#xrS` a un servicio | Los `.kpi` muestran iniciadas, completadas, tasa de respuesta, cobertura, CSAT, NPS y CES; cada `.chart` muestra «N respuestas» y los porcentajes; las preguntas abiertas remiten a «Respuestas abiertas»; al cambiar `#xrS` los valores se recalculan | — |
| TC-026 | AC-026 | Asignar el rol `analista` en `roles/{uid}` y recargar administración | La navegación lateral incluye «Dashboard de experiencia», «Indicadores y fórmulas», «Respuestas abiertas», «Informes» y «Planes de acción», y no «Encuestas» ni «Servicios evaluables» | — |
| TC-027 | AC-027 | axe-core sobre `#xsurvey` con una encuesta publicada y sobre el editor; recorrido con teclado | Sin violaciones serias de WCAG A/AA; cada pregunta es `fieldset`/`legend`; los errores tienen `role="alert"` | — |
| TC-028 | AC-028 | Recorrer el dashboard, la ficha de indicadores y «Respuestas abiertas» con datos de la demo; descargar el PDF del informe ejecutivo | No aparecen nombres, identificaciones ni correos de quien respondió; el pie del PDF dice «Datos agregados, sin información personal» | — |

## Regresión

La suite mínima vigente de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos) **no tiene todavía escenarios propios del motor de encuestas**; solo la tocan de forma indirecta el escenario 13 (filtros de informes → TC-022) y el 14 (una categoría creada en administración aparece sin cambiar código → TC-018).

Cuando exista la suite versionada (T-012) se propone incorporar: **TC-009, TC-013, TC-014, TC-015, TC-018, TC-019, TC-020, TC-021 y TC-024**. TC-019 a TC-021 son además las pruebas unitarias de `xInd` que exige el criterio 3 de equivalencia funcional (diferencia 0 en los indicadores) de [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md#criterios-de-equivalencia-funcional).
