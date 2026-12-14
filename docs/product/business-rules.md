# Reglas de negocio

> Responsabilidad: fuente única de las reglas de negocio (`BR-xxx`). Otros documentos las referencian por ID y no las copian.
>
> **Estado:**
> - `APPROVED`: pedida o confirmada explícitamente por el equipo CRAI.
> - `IMPLEMENTED`: existe en el prototipo.
> - `VERIFIED`: probada en el prototipo, con evidencia en `references/verification-evidence/`.
> - `PROPOSED`: propuesta sin aprobación.
> - `PENDING`: falta una decisión o un insumo.
> - `UNKNOWN`: no se pudo confirmar.
>
> «Dónde» indica la función del prototipo que hoy la aplica, en `references/original-prototype/prototipo-unificado/js/`. Ninguna regla está validada del lado servidor (ver [../engineering/security.md](../engineering/security.md)).

## Catálogo vigente

Fuente: catálogo en ejecución exportado el 2026-12-04 (`references/source-documents/catalogo-en-ejecucion-2026-12-04.json`) y `datos/catalogo.json` del paquete.

| Piso | Tipo (`categoriaId`) | Grupo visible | Recursos activos | Capacidad | Mín. | Máx. | Anticipación del recurso | Aprobación |
|---|---|---|---|---|---|---|---|---|
| 1 | Sala de lectura (`c-sala-lectura`) | Salas | 1 | 10 | 60 min | 2 h | 7 días | No |
| 2 | Sala de estudio en grupo (`c-sala-grupal`) | Salas | 5 | 8 | 60 min | 2 h | 7 días | No |
| 2 | Cubículos individuales (`c-cubiculo`) | Uso individual | 8 | 1 | 30 min | 2 h | 7 días | No |
| 2 | Computadores (`c-puesto-pc`) | Uso individual | 40 | 1 | 30 min | 2 h | 7 días | No |
| 2 | Sala de capacitaciones (`c-sala-cap`) | Capacitaciones | 1 | 35 | 60 min | 1 h 30 min | 30 días | **Sí** |
| 3 | Sala Digicampus (`c-digicampus`) | Salas | 2 | 20 | 60 min | 1 h 30 min | 14 días | **Sí** |
| 3 | Zona Gamer/Videojuegos (`c-zona-gamer`) | Zonas de entretenimiento | 1 | 2 | 30 min | 1 h 30 min | 7 días | No |
| 3 | Zona Audiovisual (`c-zona-av`) | Zonas de entretenimiento | 4 | 2 | 30 min | 2 h | 7 días | No |
| 3 | Zona de Películas (`c-zona-cine`) | Zonas de entretenimiento | 1 | 5 | 60 min | 2 h | 7 días | No |

Total: 63 recursos activos. Hay 64 registros; `POR-01` «Portátil de préstamo 1» está inactivo.

Numeración: los nombres («Sala de estudio en grupo 3», «Cubículo individual 5») son **provisionales**. La numeración real está pendiente (Q-006).

## Tipos de usuario y límites

`IMPLEMENTED`. Valores iniciales editables por el superadministrador (colección `tiposUsuario`).

| Tipo (`id`) | Anticipación | Reservas activas por día | Por semana | Campo de perfil exigido |
|---|---|---|---|---|
| Estudiante (`t-est`) | 7 días | 2 | 6 | Programa académico |
| Profesor (`t-prof`) | 14 | 3 | 10 | Facultad / Instituto de Idiomas |
| Administrativo (`t-col`) | 14 | 3 | 10 | Dependencia |
| Egresado (`t-egr`) | 7 | 1 | 3 | Programa académico |
| Invitado (`t-ext`) | 7 | 1 | 2 | Tipo de visitante («Visitante») |
| Investigador (`t-inv`) | 14 | 3 | 10 | Facultad / Instituto de Idiomas |

## Disponibilidad

| ID | Regla | Estado | Dónde | Fuente |
|---|---|---|---|---|
| BR-001 | El día se divide en franjas de **15 minutos** (`BASE=15`). La grilla puede mostrarse en intervalos de 15, 30 o 60 min sin cambiar la granularidad real | IMPLEMENTED | `base.js` `stBase`, `stCell` | spec 01 §7 |
| BR-002 | Horario general: lunes a sábado, 7:00 a 21:00 (`cfg/general`). Cada recurso puede tener `aperturaMin`, `cierreMin` y `dias` propios. Fuera de horario la franja queda «No disponible». Los festivos y cierres **no** están modelados | IMPLEMENTED (festivos: PENDING) | `ap`, `ci`, `dias` | `00-contexto` §7 |
| BR-003 | Estados de franja, por prioridad: bloqueado > mantenimiento > reservado > pendiente > no disponible > hora pasada > disponible | IMPLEMENTED | `PRI` en `base.js` | spec 01 §7 |
| BR-004 | Un recurso está disponible para una consulta solo si está libre durante **todo** el rango pedido, no solo en la franja pulsada | IMPLEMENTED, VERIFIED | `rangeFree`, `estadoRango` (`unificado.js`) | spec 05 §8–9 |
| BR-005 | La ocupación de cada recurso por fecha vive en un único registro `ocupacion/{recursoId}__{fecha}` con mapa de franjas `HHMM → {rid, estado}` | IMPLEMENTED | `opOcup` | `00-contexto` §7 |
| BR-006 | Al reservar se toma un *lease* corto (1,2 s) sobre ese registro, se verifica que todas las franjas sigan libres y se escriben juntas. Si otra reserva tomó alguna, se rechaza con «Otra persona acaba de reservar ese horario» | IMPLEMENTED (control en cliente) | `withLease`, `claim` | spec 01 §10 |
| BR-007 | Un recurso en `mantenimiento` o en estado distinto de `activo` no se puede reservar | IMPLEMENTED | `validar`, `estadoRango` | spec 01 §15 |
| BR-008 | La vista pública muestra «ocupado», nunca quién reservó | IMPLEMENTED | grilla y resultados | Ley 1581, `00-contexto` §11 |

## Validaciones al reservar

Todas `IMPLEMENTED` en `validar()` (`base.js`), en el cliente.

| ID | Regla | Mensaje (texto real) |
|---|---|---|
| BR-010 | Nombre ≥ 3 caracteres, identificación, correo válido y tipo de usuario obligatorios | «Escribe tu nombre completo.» … |
| BR-011 | La identificación se guarda sin puntos, espacios ni comas (se limpian al escribir) | Etiqueta «Identificación (sin puntos)» |
| BR-012 | Campo de perfil obligatorio según el tipo de usuario (tabla anterior). Se elige de una lista; no se acepta texto libre | «Elige tu programa académico de la lista.», «Selecciona tu facultad o el Instituto de Idiomas.», «Elige tu dependencia de la lista.» |
| BR-013 | No se reserva en el pasado | «El horario elegido ya pasó.» |
| BR-014 | Anticipación = mínimo entre la del recurso y la del tipo de usuario | «Este recurso se puede reservar con máximo N días de anticipación.» |
| BR-015 | Duración entre el mínimo y el máximo del recurso. En la búsqueda unificada no se ajusta en silencio: se informa y se ofrece el ajuste | «Este espacio se reserva por máximo …» |
| BR-016 | Personas: entero ≥ 1 y ≤ capacidad | «Esta sala tiene capacidad para N personas…» |
| BR-017 | Máximo de reservas activas por día y por semana (lunes a domingo) según el tipo de usuario. Se cuentan las reservas pendientes, confirmadas y en curso | «Alcanzaste el máximo de N reservas por día…» |
| BR-018 | Sin cruce con otra reserva propia; respeta `entreReservasMin` (hoy 0) | «Ya tienes otra reserva que se cruza con ese horario.» |
| BR-019 | Motivo obligatorio (catálogo `cfg.motivos`) y campos adicionales por grupo (`grupos.campos`) | «Selecciona el motivo de la reserva.» |
| BR-020 | Autorización de tratamiento de datos (Ley 1581) obligatoria | «Debes autorizar el tratamiento de datos personales.» |
| BR-021 | **Recomendaciones de uso obligatorias**: no se confirma ninguna reserva sin aceptarlas. La aceptación se guarda en la reserva como `recomendaciones:{aceptadas, fecha, version:'2026-12'}` | APPROVED (2026-12-04), VERIFIED. `abrirRec`, envoltorio de `crearReserva` y `putItem` en `unificado.js` |

Texto de las recomendaciones (`RECS` en `unificado.js`):
- Norma destacada: «Prohibido ingresar y consumir alimentos».
- Bebidas solo en botella cerrada.
- Salas grupales y Digicampus se entregan con el grupo completo presente.
- Puntualidad.
- Cuidado de los espacios.
- Uso adecuado de los recursos.
- Orden y limpieza.
- Volumen de voz.
- Cumplimiento del horario.
- Objetos personales.
- Reporte de novedades.

## Ciclo de vida de la reserva

`IMPLEMENTED`. Estados (`ESTADOS` en `base.js`; enum `estado_reserva` en `despliegue/crai_reserva_schema.sql`):

```mermaid
stateDiagram-v2
  [*] --> pendiente: requiere aprobación
  [*] --> confirmada: reserva directa
  pendiente --> confirmada: aprobar (admin)
  pendiente --> rechazada: rechazar (admin)
  confirmada --> en_curso: ingreso QR / código (atención)
  en_curso --> finalizada: salida o fin de uso
  confirmada --> cancelada: usuario (≥ 30 min antes) o personal
  pendiente --> cancelada
  confirmada --> inasistencia: «Procesar inasistencias» tras la tolerancia
  inasistencia --> justificada: justificar (personal)
```

| ID | Regla | Estado |
|---|---|---|
| BR-030 | Código de reserva `CR-AAMMDD-XXXXX` (5 caracteres aleatorios) | IMPLEMENTED |
| BR-031 | Sala de capacitaciones y Sala Digicampus quedan `pendiente` hasta aprobación. Mientras tanto la franja figura como pendiente para los demás | IMPLEMENTED |
| BR-032 | El usuario cancela hasta `cancelacionMinAntes` (30) minutos antes del inicio. Después, el botón no aparece | IMPLEMENTED (solo en la interfaz) |
| BR-033 | Tolerancia de llegada configurable (10, 15 o 20 min; hoy 15) | IMPLEMENTED |
| BR-034 | Inasistencia: el personal ejecuta «Procesar inasistencias»; las reservas confirmadas sin ingreso con la tolerancia vencida pasan a `inasistencia` y se libera el tiempo restante. **No es automático**; el documento de contexto lo describía como automático | IMPLEMENTED (manual). Automatización: PENDING (Q-010) |
| BR-035 | Salas en grupo: personas declaradas al reservar y asistentes registrados al llegar | IMPLEMENTED |
| BR-036 | Aviso dentro de la plataforma 10 minutos antes del fin de reservas confirmadas o en curso (no canceladas ni finalizadas), con opción de notificación del navegador | APPROVED, VERIFIED (solo con la página abierta) |
| BR-037 | Al terminar una reserva realizada se ofrece una única **Encuesta de experiencia del servicio de reserva de espacios** (9 preguntas en 3 pasos). El espacio se identifica desde la reserva. No aplica a canceladas ni activas. Una evaluación por reserva; las pendientes se recuperan durante 60 días; no bloquea nuevas reservas | APPROVED, VERIFIED |
| BR-038 | La ventana automática de evaluación aparece una vez por visita y solo dentro de las 24 h siguientes al fin | IMPLEMENTED |

Hay una ambigüedad entre los textos acordados:
- El ícono pedido dice «Obligatorio cada vez que utilices cualquiera de los servicios».
- BR-037 dice que la encuesta no bloquea nuevas reservas (spec 10 §4).

Ver Q-014.

## Computadores y mantenimiento

| ID | Regla | Estado |
|---|---|---|
| BR-040 | Computadores 1 a 40 con código interno `PC-01`…`PC-40` y código de barras. 32 tienen código asignado; los equipos 4, 11, 13, 23, 25, 28, 31 y 38 están pendientes (`codigoBarrasProvisional`) | IMPLEMENTED; códigos PENDING (Q-005) |
| BR-041 | Una solicitud de mantenimiento guarda equipo, código de barras y causa (listas configurables de hardware y software) y crea un caso. Un equipo en mantenimiento no se reserva | IMPLEMENTED |

## Experiencia del usuario

| ID | Regla | Estado |
|---|---|---|
| BR-050 | Tipos de caso: queja, reclamo, sugerencia, felicitación, solicitud de información y reporte de inconveniente (`CASO_TIPOS`). La especificación habla de «PQRSF»; el tipo «petición» no existe como tal | IMPLEMENTED; nomenclatura PENDING (Q-015) |
| BR-051 | Radicado `CRAI-AAAA-NNNNN`, consecutivo por año (`contadores/casos-AAAA`, con *lease*) | IMPLEMENTED |
| BR-052 | Estados del caso: recibido, pendiente de revisión, en gestión, asignado a responsable, requiere información del usuario, escalado, en proceso de solución, resuelto, cerrado | IMPLEMENTED |
| BR-053 | Responder a un caso existente no crea un caso nuevo; la conversación continúa con el radicado | IMPLEMENTED |
| BR-054 | Escalamiento en 3 niveles (Personal CRAI, Coordinación CRAI, Dependencia institucional). **Plazos sin definir**: no se inventan tiempos legales | IMPLEMENTED; plazos PENDING (Q-011) |
| BR-055 | Los correos quedan en cola con estado. No se marcan como enviados sin SMTP institucional (`correo.estado = no_configurado`) | IMPLEMENTED; envío PENDING |
| BR-056 | CSAT: positivos = 4 y 5 (configurable). NPS: 9–10 promotores, 7–8 pasivos, 0–6 detractores. CES normalizado a 1–5 | IMPLEMENTED |
| BR-057 | La clasificación de respuestas abiertas es **por palabras clave** (`XTEMAS`) y solo sugiere un tema; el personal la revisa. No usa un modelo de IA | IMPLEMENTED |
| BR-058 | Encuesta general (`enc-general`): 18 preguntas en 10 secciones, con condicionales, avance guardado y escalas de servicio, frecuencia, Likert y valor | APPROVED, VERIFIED |
| BR-059 | Perfil del encuestado: tipo de usuario obligatorio y un solo campo según el tipo. El mismo perfil se sincroniza entre «Mis datos», encuestas y formulario de reserva. Al cambiar de tipo se borra el dato del tipo anterior | APPROVED, VERIFIED |
| BR-060 | La encuesta general se rotula «1 vez al semestre», pero hoy **se puede responder varias veces** | Rótulo IMPLEMENTED; límite PENDING (Q-013) |

## Catálogos de perfil

| Catálogo | Cantidad | Dónde vive hoy | Estado |
|---|---|---|---|
| Programas académicos | 98 en 4 niveles (Pregrado y tecnologías 42, Especializaciones 42, Maestrías 12, Doctorados 2) | `datos/catalogos-encuesta.json`, incrustado en `perfil-encuesta.js` | APPROVED (lista de la usuaria; dice que «debe validarse con el catálogo institucional vigente») |
| Programas (colección `programas`) | 75 | Base de datos, editable en Administración | IMPLEMENTED; **duplica** el anterior (TD-001) |
| Facultad / Instituto de Idiomas | 6 (incluye Bienestar Universitario) | `catalogos-encuesta.json` | APPROVED |
| Facultades (`FACS` en `modulos.js`) | 4 | Código | Duplicado (TD-001) |
| Dependencias | 29 | `catalogos-encuesta.json` | APPROVED |
| Relación programa → facultad | El campo `programas.facultad` existe y `xFac` lo lee, pero **los 75 documentos lo tienen vacío** | Base de datos | PENDING (Q-004): no falta el campo, faltan los datos |

Que cada catálogo de perfil tenga una sola fuente administrable y que lo histórico se conserve es exigencia de S01 §17 y del artículo 10 de la constitución, y hoy **no tiene `BR` propia**: se trabaja en la spec [021](../../specs/021-catalog-single-source/spec.md).

## Reglas encontradas en el código sin registro previo

> Estas reglas **ya operan en el prototipo** y no estaban en este documento: se reconstruyeron leyendo el código durante la especificación del 2026-12-07. Su estado es `IMPLEMENTED, sin aprobación`: el equipo CRAI debe confirmarlas, corregirlas o retirarlas. La spec que levantó cada una se cita al final de la fila. Ninguna está validada del lado servidor.

### Validaciones de formulario y de catálogo

| ID | Regla | Estado |
|---|---|---|
| BR-022 | La descripción de un caso exige al menos 15 caracteres y la fecha del acontecimiento no puede ser futura | IMPLEMENTED, sin aprobación (spec 010) |
| BR-023 | Los adjuntos de un caso admiten PDF, JPG y PNG hasta 5 MB. En planes de acción el `accept` es solo `image/*`, así que **no** admite PDF: inconsistencia a resolver | IMPLEMENTED, sin aprobación (specs 010, 011) |
| BR-024 | El código de un recurso es único y su duración mínima no puede superar la máxima | IMPLEMENTED, sin aprobación (spec 007) |
| BR-025 | No se puede eliminar un recurso con reservas activas futuras | IMPLEMENTED, sin aprobación (spec 007) |
| BR-026 | Un bloqueo no puede cruzarse con reservas activas; al retirarlo se liberan sus franjas | IMPLEMENTED, sin aprobación (spec 007) |
| BR-027 | En la configuración general, la hora de cierre debe ser posterior a la de apertura | IMPLEMENTED, sin aprobación (spec 007) |
| BR-028 | En un plan de acción, la fecha límite no puede ser anterior al inicio | IMPLEMENTED, sin aprobación (spec 011) |
| BR-029 | Las imágenes que se suben a `assets` se limitan a 3 MB | IMPLEMENTED, sin aprobación (spec 016) |

### Ciclo de vida: equipos y cierre de uso

| ID | Regla | Estado |
|---|---|---|
| BR-039 | **Entrega y devolución de equipos.** Si el grupo del recurso tiene `clase === 'equipo'`, el ingreso y la salida cambian de significado: «Registrar entrega» y «Registrar devolución», con «Estado del equipo al entregarlo» y «al recibirlo» en `checkin.obs` y `checkout.obs`, y estados `en_curso` y `finalizada`. BR-041 solo cubre mantenimiento. Hoy ningún recurso activo la ejercita: el único del grupo de equipos es `r-por-01`, inactivo y de demo | IMPLEMENTED, sin aprobación; sin recursos activos (spec 019, Q-046) |
| BR-042 | El fin efectivo de una reserva es el menor entre el fin programado y la salida registrada | IMPLEMENTED, sin aprobación (spec 013) |
| BR-043 | «Finalizar mi uso» libera las franjas restantes y pasa la reserva a `finalizada` con su `checkout` | IMPLEMENTED, sin aprobación (spec 013) |
| BR-044 | El aviso de fin de reserva se posterga 30 minutos con «Recordarme más tarde»; la invitación automática a la encuesta aparece 4 segundos después | IMPLEMENTED, sin aprobación (spec 013, Q-041) |
| BR-045 | Los datos de la demo y los de la plataforma se aíslan por clave de `localStorage` y no se mezclan. Vivía en ADR-010, PDR-003 y las reglas de agentes, sin `BR` | IMPLEMENTED, sin aprobación (spec 016) |
| BR-046 | Un editor sin registro en `roles/{uid}` recibe el rol `atencion` por omisión | IMPLEMENTED, sin aprobación (spec 007) |
| BR-047 | El identificador de un campo adicional se deriva de su etiqueta (`slug(label)`), así que al renombrar la etiqueta cambia la clave guardada en las reservas nuevas | IMPLEMENTED, sin aprobación; **efecto no deseado** (spec 007) |
| BR-048 | El borrado de los datos locales del paquete exige confirmación | IMPLEMENTED, sin aprobación (spec 016) |

### Experiencia: casos, encuestas y perfil

| ID | Regla | Estado |
|---|---|---|
| BR-061 | Al cerrarse un caso, la persona puede calificar la solución de 1 a 5 (`satisfaccionCierre`) | IMPLEMENTED, sin aprobación (spec 010) |
| BR-062 | La persona puede «Solicitar revisión o escalamiento» de su caso | IMPLEMENTED, sin aprobación (spec 010) |
| BR-063 | Las acciones del personal sobre un caso quedan en su historial | IMPLEMENTED, sin aprobación (spec 010) |
| BR-064 | Las alertas de vencimiento no se repiten para el mismo nivel de un caso | IMPLEMENTED, sin aprobación (spec 010) |
| BR-065 | La encuesta general guarda el avance en `items[rid].paso` y se reanuda por el registro con `actualizado` más reciente | IMPLEMENTED, sin aprobación (spec 014) |
| BR-066 | Las preguntas que no llegaron a mostrarse se guardan como `null`, no se omiten | IMPLEMENTED, sin aprobación (spec 014) |
| BR-067 | «Oportunidades de mejora» se sugiere con al menos 3 respuestas y lista hasta 6 | IMPLEMENTED, sin aprobación (spec 014, Q-012) |
| BR-068 | Si el dato guardado ya no está en el catálogo vigente, el combobox avisa «Dato anterior: «…». Elige la opción equivalente de la lista.» y conserva el valor histórico | IMPLEMENTED, sin aprobación (spec 015) |
| BR-069 | Las facultades históricas se normalizan a las 6 vigentes (`facCanon`). **Efecto no deseado:** `previoMD` además **adivina** la facultad desde el nombre del programa por palabras clave, y ese valor adivinado se guarda si la persona envía «Mis datos» | IMPLEMENTED, sin aprobación; **defecto** (spec 021, Q-054) |
| BR-070 | La reserva guarda el dato estructurado del perfil (`perfilCampo`, `nivelPrograma`, `semestre`) además del texto | IMPLEMENTED, sin aprobación (spec 015) |
| BR-071 | Los informes se nombran `crai-<tipo>_<desde>_<hasta>`, llevan encabezado institucional y su descarga queda auditada. Todo el comportamiento de informes y exportación carecía de `BR`: `business-rules.md` no contenía ninguna regla con las palabras «informe», «agregado» ni «anónimo»; el único soporte normativo era PDR-019 y S02 §13 y §15 | IMPLEMENTED, sin aprobación (spec 012) |
| BR-072 | La cola de correo pasa un envío a `fallido` tras agotar los intentos. BR-055 solo cubre que nada se marque como enviado sin credenciales | PROPOSED, no implementado (spec 020, Q-051) |

## Prototipo integrado: cuentas, sesiones de uso y Calendario CRAI

> Reglas del prototipo integrado `CRAI-App-Local/` (specs 026–028), reconstruidas del código el 2026-12-12
> ([../architecture/integrated-prototype.md](../architecture/integrated-prototype.md)). Estado `IMPLEMENTED (prototipo
> integrado)`; las que dicen «sin aprobación» deben confirmarse con el CRAI. Ninguna está validada del lado servidor
> (SEC-11 a SEC-15). Los valores de las sesiones de uso son **de demostración** (Q-066).

### Cuentas y acceso

| ID | Regla | Estado |
|---|---|---|
| BR-073 | Confirmar una reserva de espacio, una asesoría o una inscripción exige haber ingresado; sin cuenta se lleva a «Ingresar» y luego se vuelve al mismo punto con los datos de la cuenta | IMPLEMENTED (027, 028) |
| BR-074 | La sesión de la cuenta dura 120 min; 5 intentos fallidos bloquean 60 s (el contador es común al ingreso y a la pantalla del equipo) | IMPLEMENTED, valores sin aprobación (027) |
| BR-075 | Una invitación de personal es de un solo uso, vence a los 7 días, hay una vigente por persona, exige que el correo esté en el directorio y una contraseña de al menos 10 caracteres, y crea la cuenta con rol `funcionario` | IMPLEMENTED, sin aprobación (027) |
| BR-076 | Rutas de Reserva que exigen cuenta: `mis-reservas`, `mis-solicitudes`, `experiencia`, `admin`, `monitoreo-equipos`, `encuesta-*`, `caso-*`. `admin` y `monitoreo-equipos` excluyen al rol `usuario` (entran `funcionario` y `admin`, ver Q-071). El panel del Calendario se cierra a quien no es personal; sus páginas públicas siguen abiertas | IMPLEMENTED (027) |

### Sesiones de uso de los computadores

| ID | Regla | Estado |
|---|---|---|
| BR-077 | Parámetros: 60 min sin reserva; se puede renovar desde 10 min antes del fin, 30 min cada vez, hasta 2 veces; tope de 240 min al día por persona; margen de 15 min antes de una reserva; tolerancia sin conexión de 45 s; cierre a las 21:00 si no hay configuración | IMPLEMENTED con valores **de demostración** (Q-066) |
| BR-078 | Iniciar una sesión exige equipo activo, hora anterior al cierre, ninguna otra sesión activa en ese equipo ni de esa persona, y no superar el tope diario | IMPLEMENTED (027) |
| BR-079 | Con reserva propia que no esté `pendiente`, la sesión termina cuando termina la reserva, se admite empezar hasta 15 min antes y se registra la llegada (`checkin.por:"sesion-uso"`); al cerrar se registra la salida y se liberan las franjas sobrantes | IMPLEMENTED (027) |
| BR-080 | Sin reserva, no se inicia si otra reserva empieza en menos de 15 min, y el fin se recorta al inicio de la siguiente reserva | IMPLEMENTED (027) |
| BR-081 | Sesión y reserva son una sola ocupación: un equipo en uso se ve ocupado y no se puede reservar encima. Un equipo sin conexión **no** cuenta como libre | IMPLEMENTED (027) |
| BR-082 | Reporte de fallo desde el equipo: el archivo debe ser PDF, JPG o PNG de hasta 5 MB **y** su firma debe coincidir con su tipo; si el equipo elegido y el código de barras no coinciden se rechaza; un envío repetido en menos de 120 s devuelve el primero; el anónimo borra nombre, correo, programa, facultad y autorizaciones (conserva internamente el vínculo con la sesión, SEC-14) | IMPLEMENTED (027) |
| BR-083 | Un reporte de fallo no cambia el estado operativo del equipo: lo decide el personal | IMPLEMENTED (027) |

### Calendario CRAI

| ID | Regla | Estado |
|---|---|---|
| BR-084 | Capacitaciones: inscripción abierta si está `publicada` y no ha pasado `inscripcionHasta` (o el inicio); sin cupo, lista de espera si está activa, o «Los cupos se agotaron.»; al cancelar una inscripción se promueve a la primera persona en espera; el cupo no puede superar la capacidad de la sala; ocupan cupo `inscrito` y `asistio`; la constancia solo se emite con `asistio` | IMPLEMENTED, sin aprobación (Calendario original; 028) |
| BR-085 | Lo público de la agenda (agenda pública del Calendario y Calendario de actividades de Reserva) son **solo** capacitaciones `publicada` y eventos de tipo `evento` en calendarios de visibilidad `publica`; nunca reservas, borradores, canceladas, notas, participantes ni inscritos (solo el conteo de cupos). Visibilidad por defecto: capacitaciones pública; personal privada; institucional, equipo, reuniones, asesorías y atención internas | IMPLEMENTED (028 corrigió que se colaban borradores) **Comprobado en ejecución (2026-12-13):** un borrador no aparece en la agenda pública del Calendario (030/evidence). |
| BR-086 | Asesorías: disponibilidad por defecto lunes a jueves 8:00–12:00 y 14:00–17:00, viernes 8:00–12:00 y 14:00–16:00; aviso mínimo 4 h; hasta 30 días; descanso 10 min entre citas; la oferta formativa exige 5 días hábiles (lunes a viernes, **sin** descontar festivos, Q-072). Paso de 15 min para servicios de 30 min o menos, si no 30 min | IMPLEMENTED, sin aprobación (Calendario original) **Cambio aprobado (PDR-038, 2026-12-13), sin implementar:** sábados 8:00–18:00 y festivos de Colombia descontados automáticamente. |
| BR-087 | El texto «Puedes cancelar o reprogramar hasta 2 horas antes.» se muestra pero **no se aplica**: se puede cancelar en cualquier momento | IMPLEMENTED como texto; **defecto o decisión pendiente** (Q-070) **Decidido (PDR-038):** plazo configurable, por omisión 2 h, y se aplica. Sin implementar. |
| BR-088 | Las áreas, personas y servicios retirados de `datos-crai.js` pasan a `activo:false` y no se borran; la siembra no sobrescribe lo marcado `editadoPorCRAI` | IMPLEMENTED (026–028) |
| BR-089 | Inscripciones: la inscripción interna por el personal se salta el cierre; la asistencia por QR (de 1 h antes a 1 h después) registra a quien no estaba inscrito sin revisar el cupo; la promoción desde la lista de espera también ocurre al subir el cupo, y existe promoción manual | IMPLEMENTED, sin aprobación (Calendario CRAI; TD-029) **Cambio aprobado (PDR-039), sin implementar:** el QR registra solo a inscritos; la inscripción interna después del cierre se mantiene. |
| BR-090 | Atención con funcionario: la persona cancela o reprograma **solo** desde la pantalla de confirmación, en la misma sesión; el personal, desde «Mis reuniones» mientras la cita no termina. Reprogramar crea una cita nueva y cancela la anterior | IMPLEMENTED, sin aprobación (Calendario CRAI; Q-086) **Cambio aprobado (PDR-038), sin implementar:** también desde la cuenta, con un enlace del correo y por el funcionario, respetando el plazo configurable. |
