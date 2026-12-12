# Spec 014 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://`, con Playwright (Chromium), CDN y fuentes bloqueadas (`googleapis`, `gstatic`, `cdnjs`), escritorio de 1366 × 900 e iPhone 13. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Dos notas del entorno:** al abrir la demo puede aparecer el diálogo de evaluación de reserva (`#frEval`), que se cierra con `#frEX` antes de seguir; y el Excel necesita `window.XLSX`, que viene de CDN, por lo que con la red bloqueada solo se prueba el CSV.
>
> **Datos:** catálogo real y datos ficticios de la demo. Nunca datos personales reales. Los textos libres de ejemplo son «Estudio desde casa», «Usar la impresora» y «Más mesas y enchufes».
>
> Selectores reales, verificados por grep sobre `js/encuesta-general.js`, `js/perfil-encuesta.js` y `js/modulos.js`:
> - ruta y pantalla: `#encuesta-enc-general`, `#experiencia`, `#xsurvey`, `#egCss`;
> - «Antes de comenzar»: `#xin`, `#xie`, `[name=pfTipo]`, `#pfDin`, `#pfProg`, `#pfFac`, `#pfDep`, `#pfVis`, `#pfSem`, `#xiS`, `#xiL`, `#xiGo`;
> - asistente: `#egf`, `#egE`, `#egPrev`, `#egNext`, `#egSave`, `#egFin`, `.eg-st`, `.eg-pl`, `.eg-pb`, `.eg-steps`, `.eg-q`, `.eg-q.bad`, `.eg-err`, `.eg-num`, `.eg-req`, `.eg-help`, `.eg-asp`, `.eg-list`, `.eg-checks`, `.eg-ops`, `.eg-lik`, `.eg-scale`, `.eg-sub`, `.eg-mx`, `.eg-mt`, `.eg-mrow`, `.eg-mhead`, `.eg-ml`, `[data-b="<matriz|id>"]`, `[data-q="<id>"]`;
> - reanudación y cierre: `.eg-resume`, `#egResume`, `.eg-final`, `.eg-ok`, `.eg-ok-a`;
> - panel: `#snav button[data-t="xperfiles"]`, `.eg-vt button[data-v="uso|satisfaccion|tipos|preguntas|comentarios"]`, `#pfE`, `#pfD`, `#pfH`, `#pfT`, `#pfP`, `#pfF`, `#pfDp`, `#pfX`, `#pfXl`, `#pfCsv`, `.pf-kpis`, `.eg-pn`, `.eg-br`, `.eg-mejora`, `.eg-heat`, `.eg-com`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Abrir `#encuesta-enc-general`, completar el perfil y pulsar `#xiGo`; repetir con otra encuesta publicada (`enc-fin-reserva`) | En la general aparece `#egf` con `.eg-st`; en la otra, el formulario `#xqf` sin `.eg-prog` | t15 (solo la general) |
| TC-002 | AC-002 | Unitaria sobre `window.CRAI_EG_DEF`: contar `secciones`, los `numero` distintos de las preguntas con `activa !== false`, el total de registros activos y `pasosDe(e).length` | 10 secciones, 18 números distintos, 60 registros activos, 10 pasos | — |
| TC-003 | AC-003, AC-004 | Entrar al asistente y leer `.eg-st`, `.eg-pl` y el número de `.eg-steps li` | `.eg-st` trae el número 1 y el título «Frecuencia y uso de los servicios»; `.eg-pl` trae «Sección 1 de 10» y «0% completado»; 11 marcas | t15 |
| TC-004 | AC-006 | En la sección 2 leer `.eg-num`, `.eg-req`, `.eg-help` y `.eg-asp` del bloque de P3 | «Pregunta 3»; asterisco con `aria-label="obligatoria"`; «Aspecto a evaluar: Material bibliográfico (libros, películas, revistas, periódicos y diccionarios)» | — |
| TC-005 | AC-005 | En la sección 1 elegir «No la visito. ¿Por qué?» en `.eg-list`; pulsar `#egNext`; marcar «Otro. ¿Cuál?» en `.eg-checks`; pulsar `#egNext` | `.eg-sub[data-q="g1_otro"]` sin `hidden`; `[data-b="g1"] .eg-err` dice «Completa el campo adicional para esta respuesta.»; lo mismo en `[data-b="g2"]` | t15 |
| TC-006 | AC-010 | Entrar a una sección y pulsar `#egNext` sin responder nada | No se avanza; `#egE` dice «Te falta responder las preguntas …»; hay tantos `.eg-q.bad` como bloques obligatorios; el foco queda en el primero | t15 |
| TC-007 | AC-007, AC-011 | Ir a la sección 7 (P12, 14 aspectos); calificar 3 filas; pulsar `#egNext` | Un solo `[data-b="g12"]` con 14 `.eg-mrow` y `.eg-mhead` de 6 columnas; el error nombra los 11 aspectos faltantes; esas filas quedan `.bad` | Parcial: t15 (P3), t16 (P5) |
| TC-008 | AC-008 | Leer las etiquetas de `[data-b="g5"] .eg-mhead span` y el valor guardado tras calificar `g5_1` con la cuarta columna | Muy malo, Malo, Regular, Bueno, Excelente, No aplica / No sabe; `respuestas.g5_1 === 4`; al elegir la columna «No aplica» se guarda `'na'` | Parcial: t15 (`g5_1` numérico) |
| TC-009 | AC-009 | Leer las opciones de `[data-q="g7"] .eg-ops` y de `[data-q="g18"] .eg-scale` | P7: Nunca, Casi nunca, Algunas veces, Casi siempre, Siempre. P18: 1 a 5 con Nada valioso… Extremadamente valioso; `respuestas.g18` numérico | Parcial: t15 (`g18` numérico) |
| TC-010 | AC-012 | Completar la sección 1 y pulsar `#egNext`; leer `S.x.respMias[S.x.cur.rid]` | `paso === 1`, `actualizado` con la hora, y `respuestas` con lo de la sección 1 | t15 |
| TC-011 | AC-016 | Avanzar a la sección 3 y pulsar `#egPrev` dos veces | P1 conserva su opción, el motivo conserva su texto y P2 conserva el número de casillas marcadas | t15 |
| TC-012 | AC-013, AC-014 | En la sección 3 pulsar `#egSave`; volver a `#encuesta-enc-general` | Aviso «Guardamos tu avance…» y vuelta a `#experiencia`; al volver, `.eg-resume` dice «Vas en la sección 3 de 10»; `#egResume` abre esa sección con las respuestas puestas | t15 |
| TC-013 | AC-015 | Completar las 10 secciones; en `.eg-final` pulsar `#egFin`; leer la respuesta en la base | `.eg-ok h2` dice «¡Encuesta enviada con éxito!»; la respuesta tiene `completa: true`, `finalizada` y las claves `g*` | t15 |
| TC-014 | AC-015 | Desde `.eg-final`, borrar una obligatoria por consola y pulsar `#egFin` | `#egE` dice «Falta responder la pregunta N. Te llevamos a esa sección.» y el asistente salta a esa sección sin enviar | — |
| TC-015 | AC-005, FR-016 | Elegir «No la visito. ¿Por qué?» y escribir el motivo; cambiar P1 a otra opción; avanzar y leer lo guardado | `respuestas.g1_otro === null`; el texto no se envía como válido | — |
| TC-016 | AC-017 | iPhone 13: entrar a la sección 3 y medir `document.documentElement.scrollWidth` frente a `innerWidth` | Cada aspecto es una `.eg-mrow` en tarjeta, sin `.eg-mhead` visible; `scrollWidth ≤ innerWidth` | t16 |
| TC-017 | AC-025 | axe-core sobre el asistente en una sección con matriz; recorrido con teclado; lectura de `aria-valuenow` de `.eg-pb` | Sin violaciones serias de WCAG A/AA; `aria-label` por celda con aspecto y opción; el foco va al `.eg-st` al cambiar de sección | — |
| TC-018 | AC-018 | En administración, abrir `#snav button[data-t="xperfiles"]` y recorrer las cinco vistas de `.eg-vt` | Cada vista pinta contenido y no hay errores de página | t15 |
| TC-019 | AC-019 | Con respuestas ficticias en las que un aspecto tenga 3 calificaciones bajas, abrir la vista «Satisfacción por aspecto» | `.eg-mejora` lista ese aspecto primero, con su sección y «P<n>»; los aspectos con menos de 3 respuestas no aparecen | — |
| TC-020 | AC-020 | Dejar en la base solo respuestas con identificadores `q*` y abrir la vista «Uso del CRAI» | Mensaje «Sin respuestas de la versión por secciones» con la remisión a «Perfiles» y a Encuestas | — |
| TC-021 | AC-021 | Unitaria sobre `CRAI_EG_DEF.preguntas`: contar las `activa: false` con `version: 'anterior'` y comprobar que no hay identificadores repetidos | 11 preguntas conservadas (`q1`…`q11`); sin duplicados; `versionPreguntas === '2026-12'` | — |
| TC-022 | AC-022 | En el panel fijar `#pfD` y `#pfH`, elegir un `#pfT` y pulsar `#pfCsv`; repetir con `#pfXl` sirviendo XLSX localmente | CSV `encuesta-general-crai_<desde>_<hasta>.csv` con una columna por pregunta (`P5 · Préstamo de computadores`) y etiquetas en texto; el Excel trae las hojas «Respuestas» y «Satisfacción por aspecto» | Parcial: t15 (CSV) |
| TC-023 | AC-023 | Completar la encuesta y volver a `#experiencia` | Hoy: el ítem dice «Ya la respondiste una vez; puedes responderla de nuevo…» y «Responder» crea una respuesta nueva. Resultado esperado definitivo pendiente de Q-013 | — |
| TC-024 | AC-024 | En administración, abrir `enc-general` en el editor de encuestas, guardar sin cambios y volver a `#encuesta-enc-general` | La encuesta sigue mostrando el asistente de 10 secciones con sus matrices y condicionales. Comportamiento no garantizado hoy (Q-023) | — |
| TC-025 | AC-026 | Abrir «Antes de comenzar» y revisar el formulario; luego leer la respuesta guardada | No existen `#xiN`, `#xiC` ni `#xiM`; el aviso dice que la encuesta es confidencial; sin marcar `#xiL` no se puede comenzar; la respuesta trae `perfil` y `perfilVersion: '2026-12'`, sin `datos` | t14, t15 |
| TC-026 | AC-026 | Con respuestas de varios tipos de usuario, abrir «Comparar por tipo de usuario» y «Opiniones y sugerencias» | `.eg-heat` y `.eg-com` muestran tipo de usuario, programa o dependencia y fecha, y ningún nombre, correo ni identificación | Parcial: t15 (vistas pintadas) |

## Regresión

- La suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos) **no tiene hoy un escenario propio de la encuesta general**. TC-010, TC-012 y TC-013 (guardar el avance, reanudar y finalizar) son los candidatos a incorporarse en la spec [022](../022-regression-suite/spec.md): son el camino crítico del instrumento y lo único que protege las respuestas a medio diligenciar.
- TC-016 corresponde al escenario 15 de esa suite (celular de 390 px sin desplazamiento horizontal).
- TC-025 toca el escenario 12 (perfil), que pertenece sobre todo a la spec [015](../015-unified-profile/spec.md): aquí solo se comprueba que la encuesta general lo consume y lo guarda con su versión.
