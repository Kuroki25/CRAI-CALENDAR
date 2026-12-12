# Spec 013 · Casos de prueba

> Casos ejecutables para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno de referencia:** paquete local `references/original-prototype/paquete-CRAI-Reserva-UAO/demo/index.html` por `file://`, con Playwright (Chromium), CDN y fuentes bloqueadas (`googleapis`, `gstatic`, `cdnjs`), escritorio de 1366 × 900 e iPhone 13. Instrucciones en [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#cómo-reejecutarlos).
>
> **Datos:** catálogo real y reservas **ficticias** creadas por el propio script (`CR-T0`…`CR-T8`, `CR-CAN`, `CR-PEN`, `CR-FUT`, `CR-TEST-A`, `CR-TEST-B`) con el perfil ficticio «Prueba» y el tipo `t-est`. Nunca datos personales reales.
>
> **Hora:** se adelanta con `CRAI_FIN_RESERVA._setOffset(...)`; nunca se cambia el reloj del sistema.
>
> Selectores reales del prototipo (verificados por grep en `js/fin-reserva.js`):
> - aviso: `#frAviso`, `#frCd`, `#frRing`, `#frFin`, `#frOk`, `.fr-ctx`;
> - encuesta: `#frEval`, `#frEB`, `#frEE`, `#frEX`, `#frPrev`, `#frLater`, `#frNext`, `#frSend`, `#frClose`, `.fr-esp`, `.fr-q[data-q]`, `.fr-err`, `.fr-sub`, `[name=p2]`…`[name=p8_otro]`, `[name=p9]`, `.fr-gracias`, `.fr-send`;
> - Mis reservas: `#mislist`, `.fr-cal`, `.fr-done`, `.fr-np`, `.fr-nbox`, `#frNP`;
> - Tu experiencia: `#xenc`, `#frOb`, `.fr-obn`, `.fr-ob-gen`, `.fr-pend`, `[data-fr-ev]`;
> - panel: `#snav button[data-t="xevalres"]`, `.fr-kpis`, `.fr-piso[data-piso]`, `.fr-tab`, `.fr-esp-b`, `#frPer`, `#frD`, `#frH`, `#frE`, `#frP`, `#frC`, `#frS`, `#frXl`, `#frCsv`, `#frDemo`.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001, AC-004 | Crear `CR-TEST-A` `confirmada` que termina en 30 min; `_setOffset` para que falten 9 min 30 s | `#frAviso[open]`; `#frCd` cerca de «09:30»; el texto incluye el recurso y la hora de fin | t12 (1) |
| TC-002 | AC-002 | Pulsar `#frOk`, esperar; recargar y adelantar a 8 min del fin | No vuelve a abrirse; `S.mis['CR-TEST-A'].avisoFin` definido | t12 (2, 3) |
| TC-003 | AC-003 | Crear `CR-TEST-C` `cancelada` en el horario en curso y esperar un ciclo | Ningún aviso para esa reserva | t12 (4) |
| TC-004 | AC-005 | Con `CR-TEST-B` `en_curso` y el aviso abierto, pulsar `#frFin` | `estado = 'finalizada'`; `checkout.obs` con el texto del módulo; `#frEval[open]` | t12 (9) |
| TC-005 | AC-006 | En un contexto con permiso `default`, confirmar una reserva y abrir Mis reservas | Bloque `.fr-nbox` con `#frNP` y botón `.fr-np`; al denegar el permiso, el aviso interno sigue apareciendo | — |
| TC-006 | AC-007 | Cerrar la pestaña antes del momento del aviso y volver a abrirla después del fin | No hubo aviso; al volver aparece la encuesta pendiente. Documenta el límite R-03 | — |
| TC-007 | AC-008 | Fijar `_setOffset` con un desfase conocido y comprobar `CRAI_FIN_RESERVA.estado()` | El aviso se dispara según `ahora()`; `offset` refleja el desfase | t12 (1) |
| TC-008 | AC-009 | Crear 9 reservas terminadas (una por categoría), `CR-CAN` cancelada, `CR-PEN` pendiente y `CR-FUT` futura; leer `CRAI_FIN_RESERVA.pendientes()` | Las 9 están; `CR-CAN`, `CR-PEN` y `CR-FUT` no | t17 (2) |
| TC-009 | AC-010 | Crear una reserva terminada con fecha de 61 días atrás y leer `pendientes()` | No aparece | — |
| TC-010 | AC-011 | Con una reserva que termina durante la visita, dejar pasar la hora de fin; cerrar la encuesta y esperar dos ciclos | `#frEval` se abre solo una vez; no reaparece sin acción del usuario | t12 (5, 7, 10) |
| TC-011 | AC-012 | Abrir `abrirEvaluacion` para cada una de las 9 reservas y leer `.fr-esp b` | Los nueve nombres con su piso, en el orden del catálogo; encabezado «Paso 1 de 3 · Identificación del espacio» | t17 (3) |
| TC-012 | AC-013 | Avanzar al paso 2 sin responder y pulsar `#frNext` | `#frEE` dice «Te falta responder las preguntas 2, 3, 4, 5, 6, 7»; las secciones quedan con `.bad` | t17 (4) |
| TC-013 | AC-014 | En el paso 3 marcar «Otro» y enviar; luego marcar «No tengo recomendaciones» | `[data-q=p8] .fr-err` con el mensaje de «Otro»; al marcar «No tengo recomendaciones» queda como única casilla marcada | t17 (5) |
| TC-014 | AC-015 | Responder el paso 2 y el 3, pulsar `#frPrev` y volver con `#frNext`; en otra reserva usar `#frLater` y recargar `#experiencia` | Se conservan `p7` y `p8`; la reserva pospuesta sigue en `[data-fr-ev]` | t17 (6, 10) |
| TC-015 | AC-016 | Enviar la evaluación de `CR-T2` y volver a llamar `abrirEvaluacion` para la misma reserva | El diálogo no se abre; aviso «Esta reserva ya tiene una evaluación registrada.» | t17 (9) |
| TC-016 | AC-017 | Tras enviar, leer `respuestas/{uid}.items['fr-CR-T2']` | Contiene `evaluacionId`, `reservaId`, `recursoId`, `categoriaId`, `espacio`, `piso`, `fechaReserva`, `horaInicio`, `horaFin`, los nueve campos de respuesta y `enviada` | t17 (8) |
| TC-017 | AC-018 | Observar la pantalla final del envío | `.fr-gracias h2` = «¡Evaluación enviada con éxito!»; estrellas según `p7` | t17 (7) |
| TC-018 | AC-019 | Con una encuesta pendiente, completar el flujo de reserva hasta «Confirmar reserva» | La reserva se crea; ningún bloqueo ni aviso que lo impida | — |
| TC-019 | AC-020 | Abrir `#mis-reservas` con una reserva evaluada y otra terminada sin evaluar | Un `.fr-cal` «Evaluar mi experiencia» y un `.fr-done` con estrellas | t12 (11) |
| TC-020 | AC-021 | Abrir `#experiencia` con dos pendientes | El `h2` de la página es «Encuesta de experiencia del servicio de reserva de espacios»; dos `.fr-pend` con `[data-fr-ev]` | t17 (1, 10) |
| TC-021 | AC-022 | Abrir `#experiencia` sin pendientes y luego con dos; pulsar `#frOb` y `.fr-ob-gen`; repetir en iPhone 13 | Sin pendientes, `#frOb` es `DIV`; con pendientes es `BUTTON` con `.fr-obn` «2 pendientes» y abre `#frEval`; `.fr-ob-gen` lleva a `#encuesta-enc-general` | t18 (escritorio y celular) |
| TC-022 | AC-023 | Leer el estilo computado de `#frNext` y `#frSend` | `background-color` `rgb(30, 122, 76)` y `color` `rgb(255, 255, 255)` | Comprobación de estilo computado del 2026-12-04 (sin script) |
| TC-023 | AC-024 | Con rol administrador, abrir `#admin` y la pestaña `xevalres` | Ocho tarjetas en `.fr-kpis` y tres `.fr-piso` con su porcentaje | t17 (11, 12) |
| TC-024 | AC-025 | En el panel, pulsar `.fr-piso[data-piso="3"]` y seleccionar `#frS` = «Pendientes» | El detalle solo muestra reservas del piso 3 sin evaluación | t17 (13) |
| TC-025 | AC-026 | Pulsar `#frCsv` y después `#frXl` | Descarga `resultados-experiencia-reservas-crai_<desde>_<hasta>.csv`; el Excel trae las hojas «Reservas y evaluaciones» y «Por espacio» | t17 (14) solo CSV |
| TC-026 | AC-027 | En iPhone 13, abrir la encuesta y `#experiencia` | `dialog.fr-eval` a pantalla completa; `document.scrollWidth ≤ window.innerWidth` | t17 (`g8-movil.png`), t18 (`h-m.png`) |
| TC-027 | AC-028 | axe-core sobre `#frAviso` y `#frEval`; recorrido con teclado por los tres pasos | Sin violaciones serias de WCAG A/AA; todas las opciones alcanzables; foco devuelto al cerrar | — |
| TC-028 | AC-029 | Revisar el panel y la exportación con evaluaciones de varios usuarios | Ninguna columna con nombre, correo o identificación; la reserva se identifica por su código | — |
| TC-029 | AC-030 | Insertar una evaluación con la forma anterior (`calificacion.general`, `limpieza`, `atencion`) y abrir el panel | Se cuenta en las cifras y aparece en el detalle | — |
| TC-030 | AC-031 | En la demo sin evaluaciones, pulsar `#frDemo`; comprobar la plataforma | Las evaluaciones generadas tienen `demo:true` y el botón desaparece; en la plataforma `#frDemo` no existe | t17 (11, 12) |

## Regresión

TC-001, TC-003, TC-008, TC-011, TC-012, TC-015 y TC-016 cubren el escenario 11 de la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos) («Encuesta de reserva: solo reservas terminadas no canceladas; una por reserva»). TC-021 y TC-026 protegen la interfaz de F-19 en escritorio y celular.

**Advertencia:** `t12` no se puede reejecutar tal cual contra el código vigente: su tramo de encuesta usa los selectores de la primera versión (`.fr-star`, `[name=q2]`…`[name=q5]`, `calificacion`), reemplazados por los de las 9 preguntas. Sus pasos 1 a 4, 9, 10, 11 y 12 (aviso, «Finalizar mi uso», Mis reservas y panel) siguen siendo válidos. Reescritura: tarea T-019.
