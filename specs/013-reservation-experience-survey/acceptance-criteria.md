# Spec 013 · Criterios de aceptación

> Formato Dado / Cuando / Entonces. Estado de verificación:
> - **VERIFIED (prototipo)**: con evidencia en `references/verification-evidence/` (scripts del 2026-12-04, resultados en [../../docs/handoff/progress.md](../../docs/handoff/progress.md)).
> - **No verificado**: implementado, sin evidencia específica conservada.
>
> `t12` cubre el aviso de fin; `t17`, la encuesta de 9 preguntas y el panel; `t18`, los íconos «Diligenciar…». La parte de encuesta de `t12` corresponde a la **primera versión** (campos `q1`…`q5`) y ya no aplica. Los casos están en [test-cases.md](test-cases.md).

| ID | FR | Criterio | Verificación |
|---|---|---|---|
| AC-001 | FR-001 | **Dado** una reserva `confirmada` de hoy, **cuando** faltan 9 min 30 s para su fin, **entonces** aparece `#frAviso` sin recargar la página, con la cuenta regresiva corriendo | VERIFIED (prototipo): t12 (1) |
| AC-002 | FR-002 | **Dado** el aviso mostrado, **cuando** pulso «Entendido» y espero, o recargo la página, **entonces** no reaparece y la reserva queda con `avisoFin` | VERIFIED (prototipo): t12 (2, 3) |
| AC-003 | FR-001 | **Dado** una reserva `cancelada` en el horario en curso, **cuando** corre el motor, **entonces** no se muestra ningún aviso para ella | VERIFIED (prototipo): t12 (4) |
| AC-004 | FR-003 | **Dado** el aviso abierto, **entonces** muestra «¡Tu reserva está por finalizar!», el mensaje de S07, el nombre del recurso, la hora de fin, la fecha y los botones «Finalizar mi uso» y «Entendido» | VERIFIED (prototipo): t12 (captura `f1-aviso.png`, `#frCd`) |
| AC-005 | FR-005 | **Dado** una reserva `en_curso` con el aviso abierto, **cuando** pulso «Finalizar mi uso», **entonces** la reserva pasa a `finalizada` con la observación «El usuario finalizó su uso desde el aviso de fin de reserva.» y se abre la encuesta | VERIFIED (prototipo): t12 (9) |
| AC-006 | FR-006 | **Dado** un navegador sin permiso de notificación, **cuando** confirmo una reserva, **entonces** veo «Activar notificaciones del navegador»; si no lo concedo, el aviso interno sigue apareciendo | No verificado |
| AC-007 | FR-007 | **Dado** la plataforma cerrada, **cuando** llega el momento del aviso, **entonces** el usuario **no** recibe ningún aviso: es un límite declarado, no un defecto | No verificado (R-03; requiere servicio de servidor) |
| AC-008 | FR-008 | **Dado** un desfase entre el reloj del dispositivo y la hora de referencia, **cuando** corre el motor, **entonces** el aviso se dispara según `ahora()` y no según `Date.now()` | VERIFIED (prototipo): t12 usa `_setOffset` para adelantar la hora |
| AC-009 | FR-009 | **Dado** nueve reservas terminadas (una por espacio), una cancelada, una pendiente de aprobación y una futura, **entonces** `pendientes()` incluye solo las nueve terminadas | VERIFIED (prototipo): t17 (2) |
| AC-010 | FR-011 | **Dado** una reserva terminada hace más de 60 días sin evaluación, **entonces** ya no aparece como pendiente | No verificado |
| AC-011 | FR-012 | **Dado** una reserva que termina en la visita actual, **cuando** pasa la hora de fin, **entonces** la encuesta se abre automáticamente una sola vez y no vuelve a abrirse sola en esa visita | VERIFIED (prototipo): t12 (5, 7, 10) |
| AC-012 | FR-013, FR-014 | **Dado** cualquiera de los nueve espacios, **cuando** abro su encuesta, **entonces** el paso 1 de 3 muestra el espacio con su piso tomado de la reserva, sin pedir seleccionarlo | VERIFIED (prototipo): t17 (3) |
| AC-013 | FR-015 | **Dado** el paso 2 sin responder, **cuando** pulso «Siguiente», **entonces** no avanzo y veo «Te falta responder las preguntas 2, 3, 4, 5, 6, 7» con las preguntas marcadas | VERIFIED (prototipo): t17 (4) |
| AC-014 | FR-016 | **Dado** el paso 3, **cuando** marco «Otro» sin escribir el texto y envío, **entonces** veo «Escribe cuál es el otro aspecto, o desmarca «Otro».»; **cuando** marco «No tengo recomendaciones», **entonces** queda como única opción | VERIFIED (prototipo): t17 (5) |
| AC-015 | FR-017 | **Dado** respuestas del paso 2 y del paso 3, **cuando** vuelvo con «Anterior» y avanzo de nuevo, **entonces** se conservan; **cuando** pulso «Recordarme más tarde», **entonces** la reserva sigue pendiente en «Tu experiencia» | VERIFIED (prototipo): t17 (6, 10) |
| AC-016 | FR-018 | **Dado** una reserva ya evaluada, **cuando** intento abrir su encuesta otra vez, **entonces** no se abre y se avisa que ya tiene una evaluación registrada | VERIFIED (prototipo): t17 (9) |
| AC-017 | FR-019 | **Dado** una encuesta enviada, **entonces** `respuestas/{uid}` tiene el ítem `fr-<código>` con reserva, usuario, espacio, piso, fecha, horas y las nueve respuestas en sus campos, y `enviada` con fecha | VERIFIED (prototipo): t17 (8) |
| AC-018 | FR-020 | **Dado** el envío correcto, **entonces** veo «¡Evaluación enviada con éxito!» con el espacio evaluado y las estrellas de la pregunta 7 | VERIFIED (prototipo): t17 (7) |
| AC-019 | FR-021 | **Dado** una encuesta pendiente, **cuando** inicio una reserva nueva, **entonces** puedo completarla y confirmarla sin ninguna restricción | No verificado (revisión del código: el módulo no envuelve `crearReserva` ni `validar`) |
| AC-020 | FR-022 | **Dado** Mis reservas con una reserva terminada sin evaluación y otra evaluada, **entonces** la primera muestra «Evaluar mi experiencia» y la segunda, las estrellas de su satisfacción | VERIFIED (prototipo): t12 (11) |
| AC-021 | FR-023 | **Dado** `#experiencia`, **entonces** el encabezado es «Encuesta de experiencia del servicio de reserva de espacios» y las reservas por evaluar se listan con su botón «Evaluar» | VERIFIED (prototipo): t17 (1, 10) |
| AC-022 | FR-024 | **Dado** `#experiencia` sin pendientes, **entonces** el ícono «Diligenciar la valoración del servicio de reserva (Obligatorio cada vez que utilices cualquiera de los servicios)» no es accionable; **cuando** hay dos pendientes, **entonces** es un botón con «2 pendientes» que abre la encuesta, y el segundo ícono «(1 vez al semestre)» lleva a `#encuesta-enc-general` | VERIFIED (prototipo): t18 (escritorio y iPhone 13) |
| AC-023 | FR-025, NFR-002 | **Dado** el modal de evaluación, **entonces** «Siguiente» y «Enviar evaluación» tienen fondo `#1E7A4C` y texto blanco legible | No verificado con script (estilo computado comprobado el 2026-12-04) |
| AC-024 | FR-026 | **Dado** el panel `xevalres` con evaluaciones, **entonces** muestra las ocho cifras generales y la satisfacción por piso 1, 2 y 3 | VERIFIED (prototipo): t17 (11, 12) |
| AC-025 | FR-027 | **Dado** el panel, **cuando** filtro por piso 3 y por estado «Pendientes», **entonces** el detalle solo lista reservas del piso 3 sin evaluación | VERIFIED (prototipo): t17 (13) |
| AC-026 | FR-028 | **Dado** el panel con filtros aplicados, **cuando** pulso «CSV», **entonces** se descarga `resultados-experiencia-reservas-crai_<desde>_<hasta>.csv` | VERIFIED (prototipo): t17 (14). Excel: No verificado |
| AC-027 | NFR-003 | **Dado** un iPhone 13 emulado, **cuando** abro la encuesta y los íconos, **entonces** el modal ocupa la pantalla completa y la página no se desplaza horizontalmente | VERIFIED (prototipo): t17 (`g8-movil.png`), t18 (`h-m.png`) |
| AC-028 | NFR-001 | **Dado** el aviso y la encuesta, **entonces** no hay violaciones serias de WCAG A/AA, el recorrido con teclado llega a todas las opciones y el foco vuelve al cerrar | No verificado (sin auditoría) |
| AC-029 | NFR-004, NFR-005 | **Dado** el panel abierto por el personal, **entonces** las filas identifican la reserva por su código y no muestran nombre, correo ni identificación de quien respondió | No verificado (revisión del código) |
| AC-030 | FR-029 | **Dado** una evaluación de la versión anterior de 6 preguntas, **entonces** el panel la cuenta usando `calificacion.general`, `limpieza` y `atencion`, y no se pierde | No verificado |
| AC-031 | FR-030 | **Dado** un entorno de demostración sin evaluaciones, **cuando** genero las de ejemplo, **entonces** quedan marcadas `demo:true` y el botón desaparece; en la plataforma esa opción no existe | VERIFIED (prototipo): t17 (11, 12) |
