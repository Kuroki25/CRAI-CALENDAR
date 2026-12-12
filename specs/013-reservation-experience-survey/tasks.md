# Spec 013 · Tareas

> Estado:
> - `DONE`: implementado en el prototipo (reconstruido del código de `fin-reserva.js` y del registro del 2026-12-04).
> - `TODO`: pendiente.
> - `BLOCKED`: depende de una pregunta abierta o de una decisión.
>
> Cada tarea traza a FR o NFR y, cuando aplica, a AC.

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Hora de referencia (`sincronizar`, `ahora`, `offset`) y motor único `tick` cada segundo | FR-008, NFR-007, AC-008 | DONE |
| T-002 | Aviso `#frAviso` con cuenta regresiva, textos de S07 y control de una vez por reserva (`avisoYa`, `avisoFin`) | FR-001…FR-004, AC-001…AC-004 | DONE |
| T-003 | «Finalizar mi uso»: `finalizarUso` con `release` del tiempo restante y `patchItem` a `finalizada` | FR-005, AC-005 | DONE |
| T-004 | Notificación del navegador opcional (`puedeNotif`, `notificar`, `pedirPermiso`) y avisos en la confirmación y en Mis reservas | FR-006, AC-006 | DONE (AC-006 sin evidencia) |
| T-005 | Reglas de elegibilidad y pendientes: `ESTADOS_EVAL`, `terminada`, `finDe`, `pendientes` con 60 días | FR-009…FR-011, AC-009, AC-010 | DONE |
| T-006 | Invitación automática una vez por visita y dentro de 24 h (`autoMostrada`, `VENTANA_POPUP_H`, `pospuesta`, `cerradasSesion`) | FR-012, AC-011 | DONE |
| T-007 | Definición `enc-fin-reserva` con 9 preguntas en 3 pasos y `versionPreguntas: 2026-12-v2`, conservando las preguntas anteriores inactivas | FR-013, FR-029, AC-012, AC-030 | DONE |
| T-008 | Modal `#frEval`: pasos, progreso, escalas de estrellas, opciones, condicional de «Otro», borrador y validación por paso | FR-013…FR-017, AC-012…AC-015 | DONE |
| T-009 | Identificación automática del espacio desde la reserva (`espDeCat`, tarjeta `.fr-esp`) | FR-014, AC-012 | DONE |
| T-010 | Guardado único `fr-<código>` con validación de valores, control de duplicados y campos del modelo de datos | FR-018, FR-019, AC-016, AC-017 | DONE |
| T-011 | Confirmación de envío y refresco de Mis reservas y Tu experiencia | FR-020, FR-022, AC-018, AC-020 | DONE |
| T-012 | «Tu experiencia»: encabezado, lista de pendientes, estado vacío, exclusión de «Encuestas abiertas» e íconos «Diligenciar…» con conteo | FR-023, FR-024, AC-021, AC-022 | DONE |
| T-013 | Botones «Siguiente» y «Enviar evaluación» en verde `#1E7A4C` con texto blanco (corrige U-02) | FR-025, NFR-002, AC-023 | DONE (sin script) |
| T-014 | Panel `xevalres` con cifras generales, pisos, gráficos, tablas, filtros y exportación a Excel y CSV | FR-026…FR-028, AC-024…AC-026 | DONE |
| T-015 | Generador de evaluaciones de ejemplo solo en entornos de demostración | FR-030, NFR-009, AC-031 | DONE |
| T-016 | Resolver Q-009: ¿aviso y encuesta solo con ingreso registrado? Ajustar FR-001 y FR-009 según la respuesta | FR-001, FR-009 | BLOCKED (Q-009) |
| T-017 | Resolver Q-014: texto del ícono frente a BR-037 (U-06). Corregir el texto o la regla, nunca ambos a medias | FR-021, FR-024, AC-019 | BLOCKED (Q-014) |
| T-018 | Resolver Q-013 y retirar o aplicar el rótulo «1 vez al semestre» (U-05), coordinado con la spec 014 | FR-024 | BLOCKED (Q-013) |
| T-019 | Reescribir `t12` contra la encuesta vigente y versionar t12, t17 y t18 como regresión sin rutas de sesión | AC-001…AC-005, AC-011 | TODO (TD-011) |
| T-020 | Verificar la ventana de 60 días, el permiso de notificación, la exportación a Excel y la compatibilidad con la versión anterior | AC-006, AC-010, AC-026, AC-030 | TODO |
| T-021 | Auditoría de accesibilidad (axe-core y teclado) del aviso y de la encuesta; corregir hallazgos | NFR-001, AC-028 | TODO |
| T-022 | Revisión de privacidad del panel y de la evaluación con `security-reviewer`; dejar constancia | NFR-004, NFR-005, AC-029 | TODO |
| T-023 | Validación en el servidor: unicidad `UNIQUE reserva_codigo`, dueño de la reserva y estado al recibir la evaluación | NFR-006 | BLOCKED (ADR-006) |
| T-024 | Decidir si los nueve espacios se leen del catálogo y si la ventana de 24 h, los 60 días y los 30 min pasan a `cfg/general` | FR-011, FR-012, FR-014 | BLOCKED (decisión; TD-001) |
| T-025 | Definir y medir una métrica de rendimiento del panel con un volumen realista de evaluaciones | NFR-008 | TODO |
| T-026 | Proponer tokens para el ámbar y el naranja del aviso en `design-system.md` | NFR-010 | TODO (TD-007) |
| T-027 | Evaluar notificaciones con la plataforma cerrada (worker, correo o push) con un ADR | FR-007, AC-007 | BLOCKED (R-03, ADR-006) |
