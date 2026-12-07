# Spec 002 · Criterios de aceptación

> Formato Dado / Cuando / Entonces. Estado de verificación:
> - **VERIFIED (prototipo)**: con evidencia en `references/verification-evidence/`.
> - **No verificado**: implementado, sin evidencia específica conservada (F-01 figura como «Reportada»: los scripts del 2026-12-03 no se conservaron).
> - **BLOCKED**: el comportamiento no existe todavía y depende de una pregunta abierta.
>
> Los casos de prueba están en [test-cases.md](test-cases.md).

| ID | FR | Criterio | Verificación |
|---|---|---|---|
| AC-001 | FR-001, FR-010 | **Dado** el catálogo en ejecución, **cuando** el personal crea en administración una categoría activa con un recurso activo, **entonces** ese tipo aparece en la consulta de disponibilidad y en la grilla **sin modificar ningún archivo de código** | No verificado (escenario de regresión 14, PENDING) |
| AC-002 | FR-003, FR-004 | **Dado** una categoría con recursos y reservas históricas, **cuando** se desactiva o se elimina lógicamente, **entonces** sus recursos dejan de aparecer en las vistas públicas y las reservas y estadísticas que la usan siguen existiendo | No verificado |
| AC-003 | FR-002, FR-005 | **Dado** el conjunto de recursos visibles, **entonces** aparecen ordenados por piso ascendente y, dentro del piso, por código con orden numérico natural (`PC-2` antes de `PC-10`) | No verificado |
| AC-004 | FR-006, FR-007 | **Dado** un recurso del catálogo, **cuando** abro su ficha, **entonces** veo ubicación y piso, capacidad, horario con sus días, duración máxima y mínima, anticipación, aprobación, estado en texto y sus características con nombre | No verificado |
| AC-005 | FR-018 | **Dado** una fecha con ocupación cargada, **cuando** se pinta la grilla del día, **entonces** hay una fila por recurso del conjunto y un botón por franja, las celdas cuyo estado no es «disponible» están `disabled` y cada celda lleva su clase de estado (`c-ok`, `c-res`, `c-pend`, `c-blk`, `c-mnt`, `c-na`, `c-past`) | VERIFIED (prototipo): t9 y t11 (`#grid .c:not([disabled])`, versión del paquete anterior al flujo unificado); t2 (`#ugrid .c:not([disabled])`) |
| AC-006 | FR-017 | **Dado** una franja seleccionada, **cuando** se intenta extender la selección 60 minutos, **entonces** solo se extiende si **todas** las franjas intermedias están libres | VERIFIED parcial (prototipo): t9 y t11 usan `rangeFree(r, fecha, ini, ini+60)` antes de extender; falta el caso negativo |
| AC-007 | FR-012, FR-014 | **Dado** un recurso libre de 10:00 a 10:45 y reservado de 10:45 a 11:00, **cuando** la grilla usa columnas de 60 minutos, **entonces** la columna de 10:00 aparece como «reservado» y la granularidad real sigue siendo de 15 minutos | No verificado (candidata a prueba unitaria de `stCell`) |
| AC-008 | FR-013, FR-015 | **Dado** el horario general de 7:00 a 21:00 de lunes a sábado, **cuando** consulto un domingo o una franja anterior a la apertura, **entonces** la franja figura «no disponible» y su celda está deshabilitada | No verificado |
| AC-009 | FR-013 | **Dado** un recurso con estado `mantenimiento`, **entonces** todas sus franjas del día figuran «en mantenimiento», ninguna es seleccionable y la ficha dice «En mantenimiento» (BR-007) | No verificado |
| AC-010 | FR-016 | **Dado** una reserva confirmada de 10:00 a 11:00, **entonces** `ocupacion/{recursoId}__{fecha}` contiene exactamente las cuatro franjas `1000`…`1045` con el código de la reserva y el estado `reservado` | No verificado |
| AC-011 | FR-016 | **Dado** la grilla de una fecha, **cuando** cambio a otra fecha, **entonces** se sustituye la suscripción de ocupación y ninguna franja de la fecha anterior se muestra como ocupada en la nueva | No verificado |
| AC-012 | FR-021 | **Dado** dos sesiones viendo la misma fecha, **cuando** una reserva una franja, **entonces** la otra ve la celda ocupada sin recargar la página | No verificado (requiere dos sesiones sobre la versión publicada) |
| AC-013 | FR-021 | **Dado** la grilla de hoy abierta, **cuando** transcurre la franja en curso, **entonces** en menos de 60 segundos esa columna pasa a «hora pasada» sin intervención | No verificado |
| AC-014 | FR-025, NFR-004 | **Dado** una franja ocupada por otra persona, **entonces** ni el texto, ni el `title`, ni el `aria-label` de la celda contienen nombre, identificación o correo; el detalle con datos solo se abre desde administración | No verificado (revisión de código: `detalleStaff` solo existe en el panel) |
| AC-015 | FR-022 | **Dado** un catálogo sin recursos, **entonces** la grilla dice «Aún no hay recursos configurados»; **dado** filtros que no deja pasar ningún recurso, **entonces** dice «Ningún recurso cumple estos filtros» | No verificado |
| AC-016 | FR-009, FR-015 | **Dado** el horario general editado en administración (por ejemplo cierre a las 20:00), **entonces** la grilla y los estados de franja respetan el horario nuevo sin cambiar código | No verificado |
| AC-017 | FR-020 | **Dado** la grilla de administración, **cuando** cambio el intervalo a 60 minutos, **entonces** las columnas pasan a una hora y una reserva de 15 minutos sigue visible por la prioridad de estados | No verificado |
| AC-018 | FR-008, FR-011 | **Dado** un grupo con campos adicionales en el catálogo, **cuando** se abre el formulario de reserva de un recurso de ese grupo, **entonces** aparecen esos campos con su etiqueta y obligatoriedad; **y dado** un tipo de usuario nuevo, **entonces** aparece en la lista sin cambiar código | No verificado |
| AC-019 | NFR-001 | **Dado** la grilla pintada, **entonces** cada celda tiene `aria-label` con recurso, horario y estado en texto, y la leyenda lista los siete estados con su nombre | No verificado (sin auditoría de accesibilidad) |
| AC-020 | FR-023 | **Dado** una fecha, **cuando** el usuario elige la vista de calendario por semana o por mes, **entonces** ve la disponibilidad agregada de ese periodo | **BLOCKED** (Q-027): no implementado |
| AC-021 | FR-024 | **Dado** un festivo o un cierre del CRAI registrado como dato, **cuando** se consulta esa fecha, **entonces** ningún recurso aparece disponible y el motivo se indica en texto | **BLOCKED** (Q-025): no modelado |
