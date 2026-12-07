# Spec 020 · Casos de prueba

> **Esta spec no está implementada.** Los casos describen **qué habría que probar** cuando existan las integraciones. Ninguno se ha ejecutado.
>
> - **Entorno:** requiere credenciales y autorización de TI UAO (Q-007) y un stack aprobado (ADR-006). **No ejecutable hoy.** Se necesitan un PostgreSQL institucional de pruebas, un buzón de pruebas y un entorno del SSO.
> - **Selectores:** por definir en la implementación. No se inventan. Los únicos puntos observables hoy son los del prototipo: el panel de cola de notificaciones (`xbCorreo`) y la configuración `cfg/experiencia.correoEstado`.
> - **Datos:** ficticios y rotulados como tales. **Nunca** datos de la versión publicada (SEC-06, Q-019) ni correos de personas reales: el buzón de destino es una cuenta de pruebas que TI entregue.
> - **Secretos:** las variables de entorno se cargan desde el gestor de secretos; ninguna queda en el repositorio, en la salida de la prueba ni en las capturas.
> - Instrucciones generales del entorno de pruebas del prototipo: [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md).

| ID | AC | Pasos | Resultado esperado | Evidencia existente |
|---|---|---|---|---|
| TC-001 | AC-004 | Sobre una base PostgreSQL limpia, crear `btree_gist` y `pgcrypto` y ejecutar los tres archivos de `despliegue/` en orden | Los tres terminan sin error; existen `reservas`, `casos`, `evaluaciones_reserva`, sus triggers y sus políticas | — (nunca ejecutado) |
| TC-002 | AC-002 | Repetir TC-001 en un PostgreSQL **sin** esquema `auth` y revisar la creación de `es_personal()` y de las políticas | Se documenta el fallo real y se aplica la función de identidad equivalente; tras el cambio, la creación termina sin error | — |
| TC-003 | AC-003 | Consultar los valores del enum `rol_app` tras los dos primeros esquemas e insertar un perfil ficticio con rol `analista` | Seis valores disponibles; la inserción no falla | — |
| TC-004 | AC-005 | Insertar una reserva ficticia de 10:00 a 11:00 en un recurso y luego otra de 10:30 a 11:30 en el mismo recurso, ambas en estado vigente | La segunda se rechaza con `exclusion_violation`; la interfaz muestra el mensaje de BR-006 | — |
| TC-005 | AC-006 | Con la reserva anterior vigente, crear un bloqueo activo que se cruce; después, con un bloqueo activo, intentar una reserva que se cruce | Ambas operaciones se rechazan con los mensajes del trigger `verificar_cruce_bloqueo` | — |
| TC-006 | AC-007 | Crear dos casos ficticios en paralelo | Dos radicados `CRAI-AAAA-NNNNN` únicos y consecutivos; el cliente no puede escribir el contador | — |
| TC-007 | AC-008, AC-009 | Evaluar una reserva ficticia finalizada; repetir la evaluación; intentar `UPDATE`; evaluar una reserva cancelada y una que no ha terminado | Primera inserción aceptada; las demás rechazadas con el motivo del trigger o por la unicidad | — |
| TC-008 | AC-010 | Recorrer la lista de brechas de `data-model.md` sobre el esquema final | Cada elemento tiene tabla o columna; una reserva de prueba guarda la aceptación de recomendaciones con su versión | — |
| TC-009 | AC-011 | Cargar el catálogo y comparar los ID con `datos/catalogo.json`; recorrer encuestas, evaluaciones e informes de prueba | Cero diferencias de ID; cero referencias huérfanas | — |
| TC-010 | AC-012 | Consultar los trabajos programados del planificador | No hay trabajos registrados mientras Q-010 y Q-011 estén abiertas | — |
| TC-011 | AC-013 | Con dos usuarios ficticios A y B, consultar disponibilidad y luego leer reservas, respuestas, casos y eventos internos de B desde la sesión de A | La disponibilidad no revela identidad; cero filas ajenas; cero eventos internos | — |
| TC-012 | AC-014 | Generar una notificación desde la interfaz con la red del cliente observada | Solo se escribe en la cola; ninguna petición del cliente a un servicio de correo | — |
| TC-013 | AC-015 | Encolar tres correos de prueba al buzón de pruebas y lanzar dos workers a la vez; después, forzar un rechazo del servidor | Cada correo se entrega una sola vez y queda `enviado` con fecha; el rechazado sube `intentos` y termina en `fallido` con su error truncado | — |
| TC-014 | AC-016 | Ejecutar el worker sin una variable de entorno; revisar el repositorio y la salida de la prueba buscando secretos y direcciones | Se detiene con «Falta la variable …»; ninguna credencial, host ni dirección aparece en el repositorio ni en los registros | — |
| TC-015 | AC-017 | Con `correoEstado = no_configurado`, generar notificaciones y abrir el panel de cola de notificaciones | Todas las filas dicen «En cola (SMTP no configurado)»; ninguna dice «Enviado»; el panel declara que el envío no está activo | — (reproducible hoy en el prototipo; sin script conservado) |
| TC-016 | AC-018 | Recorrer los eventos que la plataforma encola y comparar con las filas de `plantillas_correo`; intentar encolar un evento sin plantilla | Ningún evento sin plantilla; el intento sin plantilla falla por la llave foránea y queda registrado | — |
| TC-017 | AC-019 | Desde administración, cambiar el buzón del CRAI y un nivel de escalamiento; generar una notificación | La notificación usa los valores nuevos sin cambios de código ni reinicio | — |
| TC-018 | AC-021 | Revisar el origen de cada fila cargada en la base institucional | Cero filas provenientes de la versión publicada o de la demo mientras Q-019 esté abierta | — |
| TC-019 | AC-020 | Revisar los materiales y las vistas de la versión publicada | Todas se identifican como prototipo; ninguna se presenta como producción institucional | — |
| TC-020 | AC-022, AC-023, AC-024 | Ejecutar la suite de regresión versionada contra la versión migrada, incluidas las escrituras que saltan la interfaz y una acción administrativa | Mismos mensajes, mismos indicadores y mismos formatos de código; escrituras inválidas rechazadas; registro de auditoría no editable | — (requiere la spec 022) |

## Regresión

Ninguno de estos casos entra hoy en la suite mínima de [../../docs/engineering/testing-strategy.md](../../docs/engineering/testing-strategy.md#escenarios-de-regresión-mínimos), porque no son ejecutables sin las integraciones.

Cuando exista producción, los candidatos a la suite mínima son **TC-004, TC-005, TC-007, TC-011, TC-013 y TC-016**: cubren la garantía anti doble reserva, el aislamiento de datos personales y la entrega de correo sin duplicados. **TC-015** puede incorporarse antes, como prueba de honestidad del estado del correo en el prototipo.
