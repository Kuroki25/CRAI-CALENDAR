# Spec 001 · Criterios de aceptación

> Formato Dado / Cuando / Entonces. Estado de verificación:
> - **VERIFIED (prototipo)**: con evidencia en `references/verification-evidence/`.
> - **No verificado**: implementado, sin evidencia específica conservada.
>
> Los casos de prueba están en [test-cases.md](test-cases.md).

| ID | FR | Criterio | Verificación |
|---|---|---|---|
| AC-001 | FR-001, FR-021 | **Dado** el inicio, **cuando** elijo un tipo desde el menú «Reservar espacio», **entonces** llego a `#buscar` con ese tipo cargado y la fecha, el horario y las personas que ya tenía | VERIFIED (prototipo): t3 abre el menú; la carga del tipo no tiene aserción explícita |
| AC-002 | FR-001 | **Dado** el buscador del inicio con tipo, fecha, horas y personas, **cuando** pulso «Buscar espacios disponibles», **entonces** veo los resultados de esa consulta sin otro formulario intermedio | VERIFIED (prototipo): t25, t28 |
| AC-003 | FR-002 | **Dado** el inicio, **entonces** los filtros secundarios están plegados en «Más filtros» y la opción de accesibilidad solo aparece si algún recurso tiene la característica `k-acc` | No verificado |
| AC-004 | FR-003 | **Dado** una fecha pasada o un día sin servicio, **cuando** busco, **entonces** veo el aviso con un botón que corrige la fecha (hoy o el siguiente día de servicio) | No verificado |
| AC-005 | FR-004 | **Dado** el tipo Zona Gamer (máximo 1 h 30 min) y una consulta de 2 h, **cuando** busco, **entonces** el tipo aparece como no compatible, con el motivo «se reserva por máximo 1 h 30 min», y la consulta **no** cambia sin mi acción | No verificado |
| AC-006 | FR-005 | **Dado** los resultados, **cuando** pulso «Modificar búsqueda» y cambio las personas, **entonces** los resultados se recalculan sin volver al inicio | No verificado |
| AC-007 | FR-006 | **Dado** una consulta, **entonces** los indicadores de disponibles, ocupados o pendientes y no operativos suman el total del conjunto evaluado, y la nota indica la fecha, el horario y el conjunto | Parcial: las cifras se ven en t25 (captura); falta la aserción de la suma |
| AC-008 | FR-007 | **Dado** los resultados con la pestaña Todos, **cuando** elijo «Salas», **entonces** solo veo tipos del grupo Salas y la consulta sigue igual | No verificado |
| AC-009 | FR-008, FR-009 | **Dado** Computadores con 40 recursos, **entonces** la fila muestra «x de 40 disponibles» y **no** muestra los 40 equipos hasta pulsar «Ver…» | VERIFIED (prototipo): t4 (`#ux-c-cubiculo`) y t8 (`data-exp`) usan la expansión |
| AC-010 | FR-010 | **Dado** «Mostrar solo espacios disponibles» desactivado, **entonces** los recursos ocupados o fuera de servicio aparecen con su estado en texto y sin acción de selección | No verificado |
| AC-011 | FR-011 | **Dado** un recurso libre de 10:00 a 10:45 y ocupado de 10:45 a 11:00, **cuando** consulto de 10:00 a 11:00, **entonces** no aparece como disponible | No verificado (regla en `estadoRango`; candidata a prueba unitaria) |
| AC-012 | FR-012 | **Dado** una consulta sin recursos libres, **entonces** se proponen horas cercanas con recursos libres para la **misma duración**, otros tipos compatibles y el siguiente día de servicio; ninguna alternativa incumple las restricciones | No verificado |
| AC-013 | FR-013 | **Dado** «Horario del día» para hoy, **entonces** la grilla empieza en la hora en punto actual, usa franjas de 15 min, marca el horario consultado y no desplaza horizontalmente la página en celular | VERIFIED (prototipo): t2 (`#ugrid`); celular en t25 y t28 |
| AC-014 | FR-014 | **Dado** una consulta de 2 h y un recurso con máximo de 1 h 30 min, **cuando** pulso una franja de ese recurso, **entonces** veo el aviso con «Elegir HH:MM – HH:MM» y la selección no se hace sin mi confirmación | No verificado |
| AC-015 | FR-015 | **Dado** una selección válida en «Espacios disponibles», **cuando** cambio a «Horario del día» y regreso, **entonces** la consulta, la pestaña y la selección se conservan | No verificado |
| AC-016 | FR-016, FR-017 | **Dado** un recurso seleccionado, **entonces** «Continuar con la reserva» está bloqueado y abre las recomendaciones; **cuando** marco «He leído y acepto…» y continúo, **entonces** se abre el formulario | VERIFIED (prototipo): t8, t25, t28 |
| AC-017 | FR-017 | **Dado** el formulario abierto sin haber aceptado (acceso directo), **cuando** pulso «Confirmar reserva», **entonces** no se crea la reserva y se abren las recomendaciones | VERIFIED (prototipo): t8 (reservas antes = después) |
| AC-018 | FR-017 | **Dado** una reserva confirmada, **entonces** guarda `recomendaciones:{aceptadas:true, fecha, version:'2026-12'}` y la confirmación muestra «Recomendaciones: Aceptadas» | VERIFIED (prototipo): t8, t25, t28 (`rec:true`) |
| AC-019 | FR-018 | **Dado** un perfil guardado, **cuando** paso al formulario, **entonces** recurso, horario, personas, nombre, identificación, correo, tipo de usuario y su campo de perfil vienen precargados, y el encabezado dice «Paso 4 de 4» | VERIFIED (prototipo): t26, t27 |
| AC-020 | FR-019 | **Dado** un recurso seleccionado, **cuando** otra persona lo reserva en el mismo horario, **entonces** aparece «Ese horario acaba de ocuparse» y la selección se quita | No verificado (requiere dos sesiones) |
| AC-021 | FR-020 | **Dado** una ficha abierta desde los resultados de un recurso libre todo el rango, **entonces** muestra la foto y «Seleccionar este espacio» | No verificado |
| AC-022 | NFR-001 | Todas las celdas de la grilla tienen `aria-label` con recurso, horario y estado; el modal de recomendaciones devuelve el foco al botón de origen al cerrarse | No verificado (sin auditoría) |
| AC-023 | NFR-003 | Mientras no llega la ocupación de la fecha consultada, ningún recurso se muestra como disponible | No verificado |
| AC-024 | NFR-004 | Ninguna vista de usuario muestra el nombre ni los datos de quien ocupa un recurso | No verificado (revisión del código: el panel de quién reservó solo existe en administración) |
