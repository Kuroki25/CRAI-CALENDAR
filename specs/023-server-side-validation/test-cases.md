# Spec 023 · Casos de prueba

> Casos para los criterios de [acceptance-criteria.md](acceptance-criteria.md).
>
> **Entorno: requiere el servidor de producción; no ejecutable hoy.** No existe servidor (ADR-006) y el prototipo no puede demostrar ninguno de estos controles: es precisamente lo que describen SEC-01 a SEC-05. Los casos marcados «esquema» se podrán ejecutar en cuanto los esquemas SQL preparados se ejecuten en un PostgreSQL de pruebas, aun sin decidir el stack completo.
>
> **Selectores: no aplica (pruebas de API y de reglas de acceso).** Estas pruebas no recorren la interfaz: construyen peticiones contra el servicio de datos y comprueban la respuesta y el estado de la base. La única excepción es TC-018, que inspecciona las cabeceras y los atributos de los `<script>` servidos.
>
> **Datos: ficticios y rotulados como tales.** Dos sesiones de prueba (A y B) sin datos personales reales, el catálogo real (63 recursos activos) y una base de pruebas vacía. Nunca datos de la versión publicada (SEC-06, Q-019).
>
> **Herramientas:** por definir con ADR-006. Las pruebas no dependen de CDN ni de servicios externos.

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-001 | Con la sesión A, enviar al servicio una reserva de `c-sala-cap` (requiere aprobación) con `estado: "confirmada"`, sin pasar por el formulario | La reserva queda `pendiente` o se rechaza; nunca `confirmada` | — |
| TC-002 | AC-002 | Crear para A el máximo de reservas por día de su tipo de usuario; enviar una más directamente al servicio | Rechazo con el mensaje de BR-017 del prototipo; el número de reservas no cambia | — |
| TC-003 | AC-003 | Recorrer BR-010…BR-021 incumpliendo una regla por petición y comparar los textos con los de la spec [003](../003-reservation-booking/spec.md) | Cada mensaje coincide carácter a carácter; ninguna reserva se escribe | — |
| TC-004 | AC-004 | Reserva de A que empieza en 10 minutos; pedir la cancelación con el reloj del cliente atrasado una hora | Rechazo por el límite de BR-032; la reserva sigue vigente | — |
| TC-005 | AC-005 | Enviar para una reserva `pendiente` de A el estado `finalizada` | Rechazo de la transición; estado sin cambio; nada en el historial | — |
| TC-006 | AC-006 | Lanzar en paralelo la misma reserva (recurso, fecha y periodo) desde A y desde B | Una sola fila en `reservas`; la otra petición recibe el mensaje de conflicto; ninguna ocupación huérfana | — (esquema) |
| TC-007 | AC-007 | Crear un bloqueo activo 10:00–11:00 e intentar reservar 10:30–11:30; después, a la inversa | Excepción `exclusion_violation` con «El recurso está bloqueado en ese horario» / «Hay reservas vigentes en ese horario» | — (esquema) |
| TC-008 | AC-008 | Con la sesión A, intentar escribir la ocupación de un recurso; luego consultar la disponibilidad de una franja ocupada por B | La escritura se deniega; la consulta devuelve estado y periodo sin identidad de B | — |
| TC-009 | AC-009 | Con rol `usuario`, invocar aprobar una solicitud, registrar un ingreso y exportar reservas | Las tres operaciones se deniegan | — |
| TC-010 | AC-010 | Asignar los roles `responsable` y `analista` y ejercer con cada uno una operación permitida y una no permitida | El enum acepta los seis valores; cada rol solo ejecuta lo suyo | — (esquema) |
| TC-011 | AC-011 | Con A, pedir las reservas, el perfil, las respuestas y los casos de B; después intentar una escritura en una tabla sin política | Ningún dato de B; la escritura se deniega | — (esquema) |
| TC-012 | AC-012 | Radicar dos casos en paralelo; luego intentar modificar el contador del año | Dos radicados `CRAI-AAAA-NNNNN` distintos y consecutivos; la modificación se deniega | — (esquema) |
| TC-013 | AC-013 | Enviar dos veces la misma creación de reserva con el mismo identificador de operación | Una sola reserva; código `CR-AAMMDD-XXXXX` único | — |
| TC-014 | AC-014 | Ejecutar una acción de usuario y una administrativa; leer la auditoría; intentar modificar y borrar una entrada | Dos entradas con usuario, fecha, IP y acción; `UPDATE` y `DELETE` denegados | — |
| TC-015 | AC-015 | Evaluar una reserva finalizada de A; repetir el envío; evaluar una reserva de B; evaluar una reserva que no ha terminado; intentar modificar la evaluación | Primera aceptada; las demás rechazadas con los mensajes del trigger; `UPDATE` denegado | — (esquema) |
| TC-016 | AC-016 | Guardar en el comentario de una encuesta un texto con sintaxis SQL y comillas | Se almacena literal y se devuelve igual; sin error ni efecto en la base | — |
| TC-017 | AC-017 | Repetir una escritura válida sin el token de la sesión y desde otro origen | Ambas se rechazan | — |
| TC-018 | AC-018 | Cargar la aplicación servida y revisar las cabeceras de respuesta y los `<script>` externos; después bloquear el CDN y completar una reserva | CSP y cabeceras presentes; cada script con `integrity`; con el CDN bloqueado la reserva se completa y el QR se degrada a texto | — |
| TC-019 | AC-019 | Enviar una respuesta de encuesta con un programa inexistente y otra con una dependencia inexistente | Ambas se rechazan; nada se guarda | — |
| TC-020 | AC-020 | Revisar que cada validación del cliente agregada desde la última revisión tenga su anotación en `docs/engineering/security.md` y su FR en esta spec; revisar que ningún control figure como verificado sin evidencia | Sin huecos; ningún control marcado verificado sin script, fecha, entorno y resultado | — (revisión documental, hoy ejecutable) |

## Regresión

Ninguno de estos casos entra hoy en la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos): esa suite corre contra el prototipo, que no tiene servidor.

Cuando exista el servidor, **TC-001, TC-002, TC-003, TC-006, TC-008, TC-011 y TC-014** son los candidatos a entrar en la suite de regresión versionada de la spec [022](../022-regression-suite/spec.md): cubren los dos hallazgos de severidad alta (SEC-01, SEC-02), la equivalencia de mensajes y la trazabilidad. TC-020 es una revisión documental que puede ejecutarse en cada cambio desde hoy.
