# Calendario CRAI: capacidades, integraciones y notificaciones para decidir el alcance

> Responsabilidad: inventario de lo que **hoy** tiene el Calendario CRAI (con su administración), para que el CRAI responda Q-078 (capacidades que entran en la plataforma) y Q-079 (integraciones y notificaciones). No decide nada: las decisiones se registran como PDR o ADR.
>
> Fuente: `CODE-LOCAL`, lectura de `CRAI-App-Local/calendario/index.html` (4.704 líneas) y de `fusion/fusion-calendario.js`, 2026-12-12. La aplicación no se ejecutó para este inventario. Relacionado: spec [029](../../specs/029-calendario-crai/spec.md) (as-is) y spec [030](../../specs/030-calendarios-crai-plataforma/spec.md) (plataforma).
>
> Alcance: **solo el Calendario CRAI.** La ruta `espacios` existe en su código, pero la reserva de espacios pertenece a Reserva (PDR-002) y queda fuera.

## Cómo leer la columna «Respaldo»

| Valor | Significado |
|---|---|
| PDR, BR o spec | Un requisito o una decisión confirma la capacidad |
| «Solo la aplicación entregada» | La capacidad existe porque así se entregó el Calendario (S13), pero ningún requisito la confirma para producción |
| «Propuesta» | Hay una fuente de origen, pero su spec está sin aprobar |

## 1. Capacidades

### 1.1 Páginas públicas (sin menú del personal)

| Capacidad | Qué hace hoy | Respaldo |
|---|---|---|
| Página de cada profesional (`#p-<slug>`) | Bienvenida, foto y servicios. Correo y teléfono solo si la persona lo permite | PDR-029 |
| Elegir fecha de un servicio (`#reservar-<slug>`) | Elegir día y hora libres, dar datos, aceptar Ley 1581 y confirmar. Ofrece «Agregar a Google Calendar u Outlook» | PDR-028, PDR-029 |
| Solicitar un servicio (`#solicitar`) | Formulario que asigna el área y el profesional por reglas | Solo la aplicación entregada |
| Inscripción a capacitaciones (`#inscripciones`) | Inscripción con cupo, lista de espera y cancelación por correo | 028/FR-008 (encargo del CRAI); S01 §14 (spec 019, propuesta) |
| Asistencia (`#asistencia`) | Registro por código o QR proyectado en la sesión | Solo la aplicación entregada |
| Agenda pública (`#calendario-publico`) | Capacitaciones publicadas y eventos de calendarios públicos | BR-085, PDR-031 |
| Encuesta de satisfacción y sondeo de fecha | Formularios públicos por enlace | Solo la aplicación entregada |

### 1.2 Trabajo del personal (menú)

| Grupo | Opciones | Respaldo |
|---|---|---|
| Principal | Inicio; Mi calendario (día, semana, mes, agenda); Mis reuniones (asistencia, reprogramar, cancelar); Solicitudes recibidas; Contactos (historial del contacto); Compromisos pendientes; Capacitaciones | Reuniones de asesoría: PDR-029. Capacitaciones: 028, BR-084. El resto: solo la aplicación entregada |
| Herramientas | Buscar fecha en grupo (sondeos); Encuestas de satisfacción; Estadísticas | Solo la aplicación entregada |
| Mi atención | Servicios que ofrezco; Mi disponibilidad (BR-086); Mi cuenta: perfil, identidad, enlace, modalidades, comunicaciones, sincronización, inicio de sesión, privacidad y exportación de los datos propios a CSV | Servicios y disponibilidad: PDR-029. El resto: solo la aplicación entregada |

### 1.3 Administración

Solo administradores. En el prototipo integrado entra también el funcionario (Q-071).

| Grupo | Opción | Qué hace | Respaldo |
|---|---|---|---|
| Solicitudes | Asignación de solicitudes | Áreas, reglas en orden, modo automático, por turnos o manual, regla de respaldo; por cada solicitud, la regla aplicada y su historial | Áreas: PDR-030. Asignación: solo la aplicación entregada |
| Solicitudes | Campos personalizados | Campos extra en los formularios (texto, lista, fecha, correo…). No deja borrar un campo que ya tiene valores | Solo la aplicación entregada |
| Equipo y procesos | Equipo CRAI | Directorio: alta, edición, invitaciones, inactivar. La fusión agrega las fotos | PDR-032 (fotos pendientes de Q-062) |
| Equipo y procesos | Tareas automáticas | Regla de cuándo, condiciones y acciones (ver 1.4) | Solo la aplicación entregada |
| Plataforma | Lista de calendarios | Calendarios con visibilidad pública, interna o privada | BR-085 |
| Plataforma | Integraciones | Catálogo, todas sin configurar (ver 2) | Ninguno |
| Plataforma | Insertar en un sitio web | Genera un botón, un enlace o una página insertada para guías o el sitio de la UAO | Solo la aplicación entregada |
| Plataforma | Datos y apariencia | Configuración general y tema | 026 (tema común) |
| Agregado por la fusión | Constancia de correos | Mensajes preparados para quien solicitó una asesoría | PDR-029, ADR-008 |

### 1.4 Tareas automáticas

- **Disparadores:** se reserva una reunión; se marca como realizada; la persona no asiste; se cancela; se responde la encuesta de satisfacción; alguien se inscribe en una capacitación.
- **Condiciones:** servicio, área, modalidad, tipo de usuario, anfitrión, calificación, resuelto o capacitación, combinadas con «todas» o «alguna».
- **Acciones:** todas son internas: crear tarea de seguimiento, agregar nota al historial, etiquetar el contacto, cambiar el estado del contacto. **Ninguna envía mensajes.**

## 2. Integraciones

La pantalla dice: «Ninguna integración externa está conectada en el prototipo… cada una aparece como no configurada hasta registrar sus credenciales oficiales en la fase de código». **Ninguna tiene un requisito confirmado**; todas dependen de TI (Q-007).

| Integración | Para qué | Qué requiere, según la pantalla | Estado |
|---|---|---|---|
| Google Calendar | Consultar disponibilidad, detectar conflictos, crear eventos | OAuth de Google Workspace UAO | No configurada |
| Microsoft Outlook y 365 | Sincronizar calendarios y crear reuniones | Registro de la aplicación en Microsoft Entra ID | No configurada |
| Apple Calendar | Suscripción de solo lectura por enlace ICS | Feed ICS generado en el servidor | No configurada |
| Zoom | Crear enlaces de reunión | App OAuth en Zoom Marketplace | No configurada |
| Google Meet | Enlaces de Meet desde Google Calendar | OAuth de Google Workspace UAO | No configurada |
| Microsoft Teams | Reuniones de Teams | Microsoft Graph y registro en Entra ID | No configurada |
| Webex | Crear reuniones de Webex | Integración OAuth de Webex | No configurada |
| Gmail | Asociar hilos autorizados al contacto y crear borradores | OAuth con permisos mínimos y aprobación de TI | No configurada |
| Correo transaccional | Confirmaciones, recordatorios y cancelaciones | Proveedor con dominio verificado (la pantalla nombra Resend o uno institucional) | No configurada |
| WhatsApp Business y SMS | Recordatorios por mensaje | Cuenta de WhatsApp Business API | No configurada |
| Inicio de sesión | Preferencia: Microsoft 365 (SSO) o Google Workspace | SSO institucional (Q-007) | Solo se guarda la preferencia |
| Sincronización de calendarios (Mi cuenta) | Calendario externo de consulta y de destino, sincronización en ambos sentidos | Cuenta conectada | Opciones deshabilitadas; solo el calendario interno |

**Funciona sin integración:**
- **Agregar a Google Calendar u Outlook:** enlaces que abren el calendario de la propia persona, sin autorización.
- **Insertar en un sitio web:** genera el código para pegar. La pantalla advierte que la página insertada solo la ve quien tiene sesión en la organización.

## 3. Notificaciones

| Canal | Qué existe | ¿Funciona? |
|---|---|---|
| Campana dentro del Calendario («Próximas 24 horas») | Reuniones confirmadas de las próximas 24 h, eventos con recordatorio, tareas y compromisos por vencer, solicitudes pendientes o asignadas, capacitaciones del día con su conteo de inscritos | **Sí**, solo con la página abierta y con los datos de ese navegador |
| Plantillas de correo (Mi cuenta → Comunicaciones) | Confirmación, recordatorio, cancelación, reprogramación y firma institucional | Se guardan; **no se envían** |
| Recordatorios para quien reserva | 24 h, 1 h o 15 min antes | Se guarda la preferencia; **nada los envía** |
| Avisos al profesional | Nueva reserva, cancelación, reprogramación, resumen cada mañana | Solo el canal interno, marcado «(activo)»; el correo dice «al configurar el proveedor» |
| Remitente | Correo remitente autorizado | Queda «Pendiente de verificación»; no se verifica |
| Confirmación de reserva | Pantalla de confirmada; la pantalla aclara que el correo «se activará cuando se configure el proveedor» | No se envía correo |
| Invitación a integrantes y encuestas | «Copiar mensaje», «Abrir en mi correo» y enlace a WhatsApp con el texto listo | **Manual**: la persona lo envía desde su correo o su WhatsApp |
| Asesorías (fusión) | Prepara el correo para quien solicitó y deja constancia en administración, en estado `en_cola` | **Manual**: sale solo si alguien pulsa enviar en su programa de correo |

Coherente con ADR-008: los correos van por cola y un worker de servidor, nunca desde el cliente.

## 4. Resumen para decidir

| Grupo | Capacidades |
|---|---|
| **Con requisito o decisión confirmada** | Asesorías: elegir fecha en el Calendario (PDR-028, PDR-029). Calendario de actividades e inscripción a capacitaciones (PDR-031, 028). Visibilidad pública por calendario (BR-085). Dos áreas (PDR-030). Directorio del equipo (PDR-032). Constancia de correos en cola (ADR-008) |
| **Solo porque así se entregó la aplicación** | Solicitudes con asignación automática; campos personalizados; contactos y compromisos; encuestas, sondeos y estadísticas; tareas automáticas; inserción en sitios web; asistencia por QR |
| **Propuestas sin aprobar** | Cupos y listas de espera generales para eventos (spec 019) |
| **Sin requisito** | Todas las integraciones externas y todo envío real de notificaciones (correo, recordatorios, WhatsApp, SMS) |

## 5. Aclaraciones del responsable del producto (2026-12-12)

- **Finalidad confirmada** (PDR-035): agendar atención con un funcionario según especialidad, área y servicios asignados, y consultar eventos programados. Las dos se distinguen (030/FR-011, FR-012).
- **Las aclaraciones no aprueban por sí mismas** las demás capacidades, integraciones ni notificaciones de este inventario: siguen en Q-078 y Q-079.
- **Áreas y catálogo nombrados frente al prototipo:**

| Nombrado | En el prototipo | Pregunta |
|---|---|---|
| Servicios para la Investigación | Área «Servicio de investigación» (PDR-030) | Q-083 |
| Servicios para el Aprendizaje | Área «Servicios para el aprendizaje» (PDR-030) | — |
| Desarrollo de Colecciones | Área **retirada** por PDR-030 | Q-083 |
| BREAK Cultural | «Ruta Extensión cultural · Break Cultural» en el Calendario; «BREAK cultural» en `datos-crai.js` | Q-067 |
| De cero a código | Oferta y servicio existentes | — |
| Empelículate y Cine Foro | Una sola oferta: «Cine-Foro Empelicúlate» | Q-084 |
| Familia que lee | Solo como tema de dos funcionarios | Q-084 |
| Club Infantil | No existe con ese nombre | Q-084 |
| Asesoría de Trabajo de Grado | «Asesoría en trabajo de grado» en la asignación de solicitudes | — |

## 6. Comportamiento observado en el prototipo (lectura del código, 2026-12-12)

Rutas relativas a `CRAI-App-Local/`. **Observado no es aprobado** (PDR-036): esto describe qué hace hoy el prototipo para trabajar sobre él, no lo que debe hacer producción.

### 6.1 Acceso común y relación entre las aplicaciones

- **Portada** (`index.html:124-164`): tres tarjetas: Reserva de espacios, Calendario CRAI (su panel; las páginas públicas se abren por ancla) y Computadores del CRAI (simulador, recorrido y monitoreo). Muestra las cuentas ficticias de demostración (`:167-185`) y el control de tema.
- **Navegación entre aplicaciones:** de Reserva al Calendario por «Asesorías» y por el bloque «Otra aplicación» de la administración (`fusion/fusion-reserva.js:366-413`); del Calendario a Reserva por «Ir a Reserva de espacios» (`fusion/fusion-calendario.js:695-705`). **Ninguna página vuelve a la portada** (TD-031, Q-090).
- **Qué comparten** (mismo origen, `localStorage`): cuentas y sesión de 120 min (`fusion/cuentas.js`), tema (`crai-prefs`). Reserva **lee** del Calendario personas, áreas, servicios y actividades con `puente.js`, que nunca escribe. Única escritura cruzada: la invitación de personal se crea en el Calendario, se acepta en Reserva (`#activar=`) y vuelve al Calendario para crear el perfil (`fusion/acceso-calendario.js:138-177`, `fusion/acceso-reserva.js:92-119`).
- **Administración separada:** personas, áreas, servicios, fotos y actividades se administran **solo en el Calendario**; Reserva los refleja. Reserva administra espacios, bloqueos, informes, encuestas y monitoreo de equipos.
- **Asesorías en Reserva:** «Elegir fecha» abre `calendario/index.html#reservar-<slug>`; «Ver su agenda completa», `#p-<slug>`; «Inscribirme», `#inscripciones-<id>`. Solo viaja el ancla; la sesión es la misma. Sin sesión, confirmar manda a ingresar y luego regresa.

### 6.2 Roles y administración del Calendario

| Rol | Qué ve |
|---|---|
| Sin sesión o `usuario` | Solo páginas públicas: perfil, elegir fecha, solicitar, inscripciones, asistencia, encuesta, sondeo, agenda pública. El panel queda tapado por un cerrojo (`fusion/acceso-calendario.js:40-61`) |
| `funcionario` | Panel de trabajo (Mi trabajo, Herramientas, Mi atención) **sin** administración (`acceso-calendario.js:63-69`) |
| `admin` | Además, «Administración»: asignación de solicitudes, campos, equipo, tareas automáticas, calendarios, integraciones, insertar, datos y apariencia |

- Gestionan una solicitud el administrador, el profesional asignado o el coordinador del área (`calendario/index.html:2055`).
- **`#asistente` no es el asistente con IA:** es el asistente de configuración del perfil del funcionario, de 5 pasos (`calendario/index.html:1816`, `:1987`, `:4222`). El «Asistente CRAI» con IA está en la ficha de cada contacto (§6.7).
- **Limitaciones para demostrar permisos** (TD-024): en modo local **todas las cuentas comparten la misma identidad** (`ME.id = "local"`, `:1510`), así que «Mi perfil», «Mis servicios» y «Mi disponibilidad» son el mismo registro para cualquiera; cualquier funcionario puede editar, desactivar o eliminar cualquier servicio (`:1090-1095`, `:4262-4263`); las rutas administrativas no tienen guarda de rol, solo se ocultan los botones; «Invitar» aparece para cualquiera (`:2649`).

### 6.3 Agendar atención con un funcionario

- **Horario por defecto** (`:619-621`, BR-086): lunes a jueves 8:00–12:00 y 14:00–17:00; viernes 8:00–12:00 y 14:00–16:00; **sábado y domingo sin atención**; aviso mínimo 4 h; hasta 30 días; descanso 10 min. Cada funcionario ajusta su disponibilidad y sus bloqueos; el horario institucional solo lo cambia administración (`:1948`).
- **Festivos:** solo como bloqueos manuales (`:1132`, `:1853-1865`); los días hábiles cuentan lunes a viernes (Q-072).
- **Qué ocupa la agenda:** eventos, bloqueos y ausencias del funcionario; sus reuniones y las de coanfitrión; las capacitaciones que facilita, **incluidos los borradores** (`:2857-2861`). Si el servicio no tiene funcionario asignado, cualquier evento lo bloquea (`:779`).
- **Al confirmar:** nombre, correo, tipo de usuario con su dato, teléfono, institución, preguntas, campos personalizados y consentimiento; exige cuenta (`acceso-calendario.js:75-78`); revalida el horario; queda `confirmada`. El contacto se identifica por el correo.
- **Cancelar o reprogramar:** la persona **solo** desde la pantalla de confirmación, en la misma sesión (`:1083`); no hay enlace ni token posterior (Q-086). El personal, desde «Mis reuniones» mientras la cita no termine. Reprogramar crea una cita nueva y cancela la anterior. «Hasta 2 horas antes» es solo texto (BR-087).
- **4 de las 14 personas** del directorio tienen agenda; no hay un número máximo de funcionarios en el código.

### 6.4 Eventos programados, oferta y catálogo

- **Eventos** (`S.eventos`): tipo `evento`, `bloqueo` o `ausencia`; recurrencia diaria o semanal con fecha final (hasta 500 repeticiones); en 7 calendarios. Visibilidad por defecto: capacitaciones pública, personal privada, el resto interna.
- **Capacitaciones**: entidad aparte, con estado `borrador`, `publicada` o `cancelada`, cupo, inscripción, sala y código de asistencia.
- **Oferta formativa** (`:684-711`): 24 ofertas en 7 rutas (Primeros pasos, Recursos digitales, Escritura, Investigación, Extensión cultural · Break Cultural, Acompañamiento, A tu propio ritmo). Las culturales (clubes de lectura, Cine-Foro Empelicúlate, Astro Kids, Laboratorio Prisma, De cero a código) y las de propio ritmo son **no agendables**: muestran «Cómo participar» con su horario fijo. **No se siembra** con `datos-crai.js`: se carga con la acción de administración «cargar oferta» o en la demostración (TD-030).
- **Servicios de `datos-crai.js`**: cinco, todos agendables por omisión. Dos de ellos («BREAK cultural» y «Cine foro y reserva de iPad») **no tienen área** y son agendables como cita, aunque en la oferta las actividades culturales son eventos no agendables (Q-084).
- **`agendable:false` no se impone** (TD-023): `#reservar-<slug>` abre cualquier servicio y deja agendarlo. La oferta `cine-foro` y el servicio `cine-foro` comparten el mismo enlace.
- **Agenda pública del Calendario** (`#calendario-publico`, 60 días): el código base no filtra borradores (`:2859`), pero la capa `fusion/` los quita (`fusion/fusion-calendario.js:875-883`). **Comprobado en ejecución el 2026-12-13:** un borrador no aparece (030/evidence). TD-025 y SEC-17 quedan descartados.

### 6.5 Inscripciones (complementa BR-084)

- Abiertas si la capacitación está `publicada` y no pasó el cierre. Duplicado: una inscripción vigente por correo y capacitación.
- Sin cupo: lista de espera si está activa, si no se rechaza. **Promoción automática** de la primera persona en espera al cancelar o al subir el cupo; también promoción manual.
- La persona cancela su inscripción **solo** desde la confirmación, en la misma sesión (Q-086).
- **Inscripción interna** por el personal: se salta el cierre (BR-089).
- **Asistencia por QR**: de 1 h antes a 1 h después; quien no estaba inscrito queda registrado **sin revisar el cupo** (BR-089, TD-029). Constancia en HTML solo con `asistio`.

### 6.6 Historial, borrado y estadísticas

| Borrado físico (se elimina) | Borrado lógico (se conserva) |
|---|---|
| Servicios (`:4262`), eventos o series (`:4258`), contactos con sus notas como supresión de datos (`:4280`), el propio perfil (`:1943`), reglas de asignación, tareas automáticas, calendarios sin eventos, campos sin valores; la siembra retira registros de versiones anteriores no editados ni usados | Reuniones (`cancelada`), capacitaciones (`cancelada`, con sus inscripciones), inscripciones (`cancelado`), solicitudes (`cancelada`, con historial), equipo (`activo`), áreas (`activo`), servicios (también se pueden desactivar), sondeos |

- **Auditoría:** solo las solicitudes guardan historial y traza; las interacciones del contacto y el registro de tareas automáticas hacen de historial. Servicios, equipo, perfiles y eventos **no** registran quién cambió qué.
- **Estadísticas** (`:4047-4075`): reuniones de los últimos 6 o 12 meses; las canceladas se cuentan aparte; agrupan por el nombre de servicio y anfitrión guardados en la reunión, así que **un servicio borrado sigue contando**; borrar un contacto conserva sus reuniones. Cualquier persona con panel ve las estadísticas de todos.
- Relación con la intención de conservar el historial permanentemente: Q-087 y Q-052.

### 6.7 Datos, respaldo y otros

- **Persistencia:** con base compartida (`claude.use('db')`) hay bloqueos atómicos de horario y de cupo; **en local solo en memoria** (TD-028).
- **Datos y apariencia:** muestra el modo de almacenamiento y los conteos; exporta reuniones en CSV. **No hay importar, restablecer ni respaldo.** Otras exportaciones CSV: perfil, contacto, inscritos y encuestas.
- **Asistente CRAI (IA)** (`:4090-4100`): prepara resúmenes de un contacto enviando su historial a un modelo de IA mediante `claude.use("sample")`; solo funciona en claude.ai (Q-088, SEC-18).
- **Tareas automáticas:** se ejecutan en el momento del evento, sin temporizador; solo acciones internas.

## 7. Puntos para trabajar

Estado tras el cuestionario del 2026-12-13 ([cuestionario-calendarios-crai.md](cuestionario-calendarios-crai.md)).

| # | Punto | Estado | Referencia |
|---|---|---|---|
| 1 | Borradores en la agenda pública | **Descartado:** no aparecen (comprobado en ejecución) | TD-025, SEC-17 |
| 2 | `agendable:false` no se impone; enlace `cine-foro` duplicado | Defecto del prototipo; PDR-037 fija cita o evento | TD-023 |
| 3 | Permisos por funcionario | **Decidido:** cada uno los suyos (PDR-038, 030/FR-018) | TD-024, SEC-16 |
| 4 | Enlace de vuelta al punto de acceso común | **Decidido:** sí (PDR-041, 030/FR-023) | TD-031 |
| 5 | Gestión posterior de la cita | **Decidido:** cuenta, enlace del correo y funcionario (PDR-038, 030/FR-015) | BR-090 |
| 6 | Sábados | **Decidido:** de 8:00 a 18:00 (PDR-038) | BR-086 |
| 7 | Borrado frente a historial | **Decidido** (PDR-042); retención y anonimización: Dirección de Tecnología | Q-052 |
| 8 | Áreas y catálogo | **Decidido** (PDR-037) | TD-030 |
| 9 | Asistente con IA | **Más adelante** (PDR-039) | SEC-18 |
| 10 | QR e inscripción después del cierre | **Decidido:** QR solo para inscritos; inscripción interna sí (PDR-039) | BR-089, TD-029 |
| 11 | Dos fuentes de catálogo | Deuda | TD-030 |
| 12 | Concurrencia no demostrable en local | Limitación | TD-028 |
| 13 | «Mis asesorías» no lee los datos de la demostración; `PRUEBAS-MANUALES.md` con áreas retiradas | Defecto menor | TD-026, TD-027 |

**El prototipo local no se modificó.** Difiere de lo decidido en: áreas (tiene dos), grafía «BREAK cultural», Empelículate y Cine Foro unidos, sábados sin atención, festivos manuales, plazo de cancelación no aplicado, QR sin revisar la inscripción y borrado físico de contactos.

## 8. Demostraciones (2026-12-13)

| Demostración | Resultado |
|---|---|
| Borrador en la agenda pública | **No aparece.** Ejecutado con Playwright sobre el prototipo local (`specs/030-calendarios-crai-plataforma/evidence/`) |
| «Mis asesorías» en Reserva | **Solo lista las citas;** no permite cancelar ni reprogramar (`fusion/acceso-reserva.js:249-270`) |
| Permisos con base compartida | No se puede ejecutar en local (la base compartida solo existe en claude.ai). La regla quedó decidida en PDR-038 |
| Oferta formativa frente a servicios | Decidido en PDR-037 con el prototipo como referencia |

## Preguntas que este inventario alimenta

| Pregunta | Qué responder con este documento |
|---|---|
| Q-078 | Qué filas de la sección 1 entran en la plataforma (spec 030) |
| Q-079 | Qué integraciones de la sección 2 y qué canales de la sección 3 entran, con qué proveedor y con qué autorización de TI |
| Q-071 | Si el funcionario debe entrar a la administración (sección 1.3) |
| Q-007 | Proveedores de SSO, correo y calendarios que requieren las integraciones |
