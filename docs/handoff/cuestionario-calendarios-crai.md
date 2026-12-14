# Cuestionario para cerrar las decisiones de Calendarios CRAI

> Responsabilidad: reunir en un solo lugar las preguntas abiertas de Calendarios CRAI, redactadas para responderlas directamente. Cada pregunta remite a su `Q-xxx` de [open-questions.md](open-questions.md), donde se registra la respuesta. El contexto de cada una está en [alcance-calendario-crai.md](alcance-calendario-crai.md) y en la spec [030](../../specs/030-calendarios-crai-plataforma/spec.md).
>
> **Cómo responder:** marque una opción con `[x]` o escriba en «Respuesta». «No sé todavía» es una respuesta válida: la pregunta sigue abierta sin bloquear las demás. Las preguntas marcadas **TI** las responde el responsable de infraestructura.

## Respuestas (2026-12-13)

El responsable del producto respondió el cuestionario el 2026-12-13 (CONV-2026-12-13). Las preguntas de abajo se conservan como estaban; las respuestas quedaron así:

| Preguntas | Decisión |
|---|---|
| 1–9 Catálogo | PDR-037: tres áreas, «Break Cultural», todos los servicios y eventos nombrados, Empelículate y Cine Foro distintos, Club Infantil = Astro Kids, Familia que lee propia |
| 10–16 Atención | PDR-038: sábados 8:00–18:00, horario por omisión vigente, festivos automáticos, plazo configurable (2 h), gestión por cuenta, correo y funcionario, permisos por propietario y por rol |
| 17–22 Eventos y herramientas | PDR-039: todo entra salvo el asistente con IA (más adelante); QR solo para inscritos; estadísticas para todos los funcionarios |
| 23–25 Integraciones y notificaciones | PDR-040: Google Calendar, Gmail y Webex; notificaciones por correo; remitente configurable |
| 26–31 Relación entre aplicaciones | ADR-021 y PDR-041: identidad común, backend y PostgreSQL compartidos por esquemas, acceso común en el sitio de la UAO o la Biblioteca con enlace de vuelta, Forms Hub sin relación. Nombres: «Reservas CRAI» y «Calendarios CRAI» (PDR-043) |
| 32–34 Datos | PDR-042: borrar servicios, eventos y perfiles; conservar contactos; retención y anonimización a cargo de la Dirección de Tecnología (Q-052). Constancia de fotos confirmada (Q-062) |
| 35–40 Operación | PDR-041: toda la comunidad, temporadas configurables, alojamiento y operación por la Dirección de Tecnología, sin errores conocidos; ADR-019 y ADR-020 aprobadas |
| Demostraciones | Hechas sobre el prototipo local: [alcance-calendario-crai.md §8](alcance-calendario-crai.md#8-demostraciones-2026-12-13) |

## A. Catálogo, áreas y servicios

**1. Áreas** (Q-083). PDR-030, aprobada el 2026-12-11, dejó dos áreas y retiró «Desarrollo de colecciones». El 2026-12-12 se nombraron tres. ¿Cuáles son las áreas vigentes?
- [ ] Dos: Servicios para el Aprendizaje y Servicios para la Investigación
- [ ] Tres: las dos anteriores y Desarrollo de Colecciones (se reactiva)
- [ ] Otra: ______
«Respuesta» no compliques las cosas los servicios son los ya descritos nuevamente por mi.

**2. Nombre del área de investigación** (Q-083).
- [ ] «Servicios para la Investigación»
- [ ] «Servicio de investigación» (como está en el prototipo)

**3. BREAK Cultural** (Q-067). ¿Cómo se escribe en toda la plataforma?
- [ ] BREAK Cultural  - [x] Break Cultural  - [ ] BREAK cultural

**4. ¿Cada oferta es una cita con un funcionario o un evento programado?** (Q-084). Marque una columna por fila.

| Oferta | Cita con funcionario (se elige fecha y hora) | Evento programado (se consulta y, si aplica, se inscribe) | No va |
|---|---|---|---|
| BREAK Cultural | [ ] | [ ] | [ ] |
| De cero a código | [ ] | [ ] | [ ] |
| Empelículate | [ ] | [ ] | [ ] |
| Cine Foro | [ ] | [ ] | [ ] |
| Familia que lee | [ ] | [ ] | [ ] |
| Club Infantil | [ ] | [ ] | [ ] |
| Asesoría de Trabajo de Grado | [ ] | [ ] | [ ] |
| Reserva de iPad (hoy junto a «Cine foro») | [ ] | [ ] | [ ] |
<<respuesta>> va todos!!

**5. ¿«Empelículate» y «Cine Foro» son la misma actividad?** En el prototipo son una sola: «Cine-Foro Empelicúlate» (Q-084).
- [ ] Sí, una sola  - [x] No, son dos distintas

**6. ¿«Club Infantil» es el que el prototipo llama «Astro Kids»?** (Q-084)
- [x] Sí  - [ ] No, es otro  - [ ] Astro Kids ya no existe

**7. ¿«Familia que lee» es un servicio o evento propio?** Hoy aparece solo como tema de dos funcionarios (Q-084).
- [x] Sí, debe aparecer en el catálogo  - [ ] No, es solo un tema

**8. ¿A qué área pertenecen las ofertas culturales** (BREAK Cultural, Cine Foro, De cero a código, Club Infantil, Familia que lee)? (Q-083)
Respuesta: ______BREAK Cultural______

**9. ¿Cuál es el catálogo oficial?** El prototipo tiene dos fuentes: la oferta formativa del código (24 ofertas en 7 rutas) y los servicios de la fuente común (5). ¿Hay un listado vigente del CRAI que se pueda entregar? (Q-084, TD-030)
Respuesta: ______

## B. Agendar atención con un funcionario

**10. ¿Hay atención los sábados?** Hoy el Calendario no ofrece horarios ni sábado ni domingo; Reserva abre de lunes a sábado (Q-085).
- [ ] No, solo de lunes a viernes  - [x] Sí, sábados con horario: 8 am - 6 pm______

**11. ¿El horario por omisión sigue vigente?** Lunes a jueves 8:00–12:00 y 14:00–17:00; viernes 8:00–12:00 y 14:00–16:00; aviso mínimo 4 h; hasta 30 días de anticipación; 10 min de descanso entre citas (BR-086).
- [x] Sí  - [ ] No, cambia así: ______

**12. Festivos** (Q-072). ¿Los días hábiles deben descontar los festivos de Colombia automáticamente?
- [x] Sí, automáticamente  - [ ] No, los registra administración como bloqueos

**13. Cancelación** (Q-070). El texto dice «Puedes cancelar o reprogramar hasta 2 horas antes», pero no se aplica.
- [ ] Se aplica: no se puede cancelar con menos de 2 h
- [ ] Se aplica con otro plazo: ______
- [ ] No hay plazo: se corrige el texto
<<respuesta>> esto es configurable en el dashboard lo del texto es de referencia por que se utilizara asi pero si cambiamos de opinion se debe configurar.

**14. ¿Cómo gestiona la persona su cita después de confirmarla?** Hoy solo puede cancelar o reprogramar en la pantalla de confirmación (Q-086). Puede marcar varias:
- [ ] Desde su cuenta («Mis asesorías»)
- [ ] Con un enlace en el correo de confirmación
- [ ] Solo el personal la cancela o reprograma

**15. ¿Cada funcionario administra solo sus propios servicios y su disponibilidad?** (Q-089)
- [ ] Sí, solo los suyos; administración ve y cambia todos
- [ ] Un funcionario puede editar los de otros de su área
- [ ] Otra: ______

**16. ¿Un funcionario puede entrar a la administración?** En el Calendario no; en Reserva sí (Q-071).
- [ ] No, solo el administrador, en las dos aplicaciones
- [ ] Sí, en ambas
- [ ] Solo en Reserva, a: ______

## C. Eventos e inscripciones

**17. ¿Qué capacidades de los eventos entran en producción?** (Q-078)

| Capacidad (existe en el prototipo) | Entra | No entra | Más adelante |
|---|---|---|---|
| Inscripción a eventos y capacitaciones | [ ] | [ ] | [ ] |
| Cupo máximo | [ ] | [ ] | [ ] |
| Lista de espera con paso automático al liberarse un cupo | [ ] | [ ] | [ ] |
| Fecha de cierre de inscripciones | [ ] | [ ] | [ ] |
| Asistencia por código o QR | [ ] | [ ] | [ ] |
| Constancia de asistencia | [ ] | [ ] | [ ] |
| Eventos que se repiten (diaria o semanal) | [ ] | [ ] | [ ] |

**18. Asistencia por QR de quien no se inscribió.** Hoy queda registrada aunque el cupo esté lleno (BR-089).
- [ ] Se permite  - [ ] Se bloquea si no hay cupo  - [ ] No se registra a quien no se inscribió

**19. ¿El personal puede inscribir a alguien después del cierre?** Hoy sí (BR-089).
- [ ] Sí  - [ ] No

## D. Herramientas del Calendario

**20. ¿Qué herramientas del prototipo entran en producción?** (Q-078)

| Herramienta | Entra | No entra | Más adelante |
|---|---|---|---|
| Solicitudes de servicio con asignación automática por reglas | [ ] | [ ] | [ ] |
| Campos personalizados en formularios | [ ] | [ ] | [ ] |
| Contactos y compromisos pendientes | [ ] | [ ] | [ ] |
| Encuestas de satisfacción después de la cita | [ ] | [ ] | [ ] |
| «Buscar fecha en grupo» (sondeos) | [ ] | [ ] | [ ] |
| Estadísticas | [ ] | [ ] | [ ] |
| Tareas automáticas | [ ] | [ ] | [ ] |
| Insertar en un sitio web (botón o enlace) | [ ] | [ ] | [ ] |
| Asistente CRAI con IA (Q-088) | [ ] | [ ] | [ ] |

**21. Asistente con IA** (Q-088). Resume el historial de un contacto enviándolo a un modelo de IA. Si entra, ¿quién autoriza el tratamiento de esos datos?
Respuesta: ______

**22. Estadísticas.** Hoy cualquier funcionario ve las de todos. ¿Quién debe verlas?
- [ ] Todos los funcionarios  - [ ] Cada uno las suyas; administración todas  - [ ] Solo administración

## E. Integraciones y notificaciones

**23. ¿Qué integraciones entran?** Hoy ninguna está conectada (Q-079).

| Integración | Entra | No entra | Más adelante |
|---|---|---|---|
| Microsoft Outlook / 365 | [ ] | [ ] | [ ] |
| Google Calendar | [ ] | [ ] | [ ] |
| Microsoft Teams | [ ] | [ ] | [ ] |
| Zoom | [ ] | [ ] | [ ] |
| Google Meet | [ ] | [ ] | [ ] |
| Webex | [ ] | [ ] | [ ] |
| Suscripción ICS (Apple y otros) | [ ] | [ ] | [ ] |
| Gmail | [ ] | [ ] | [ ] |
| WhatsApp Business o SMS | [ ] | [ ] | [ ] |

**24. ¿Qué notificaciones se envían y por qué canal?** (Q-079)

| Notificación | Correo | Dentro de la app | WhatsApp | No se envía |
|---|---|---|---|---|
| Confirmación de cita | [ ] | [ ] | [ ] | [ ] |
| Recordatorio de cita (¿cuándo?: ____ ) | [ ] | [ ] | [ ] | [ ] |
| Cancelación o reprogramación | [ ] | [ ] | [ ] | [ ] |
| Aviso al funcionario de una cita nueva | [ ] | [ ] | [ ] | [ ] |
| Confirmación de inscripción | [ ] | [ ] | [ ] | [ ] |
| Aviso de cupo liberado (lista de espera) | [ ] | [ ] | [ ] | [ ] |
| Resumen diario al funcionario | [ ] | [ ] | [ ] | [ ] |

**25. ¿Desde qué correo salen los mensajes?** (Q-007, **TI**)
Respuesta: ______

## F. Relación entre Reservas CRAI y Calendarios CRAI

**26. ¿Las dos aplicaciones usan el mismo inicio de sesión?** (Q-082)
- [ ] Sí, el SSO institucional en las dos  - [ ] No  - [ ] No sé todavía

**27. ¿Comparten base de datos, backend o infraestructura?** (Q-082, **TI**)
- [ ] Comparten todo  - [ ] Comparten solo lo que se defina: ______  - [ ] Independientes  - [ ] No sé todavía

**28. ¿Dónde vive el punto de acceso común?** (Q-082)
- [ ] Una página propia del CRAI  - [ ] Dentro del sitio de la UAO o de la Biblioteca  - [ ] Otra: ______

**29. ¿Cada aplicación debe tener un enlace de vuelta al punto de acceso común?** (Q-090)
- [ ] Sí  - [ ] No

**30. Nombres oficiales** (Q-081).
- [ ] «Reservas CRAI» y «Calendarios CRAI»  - [ ] Otros: ______

**31. ¿Forms Hub tiene relación con estas aplicaciones?** No aparece en ninguna fuente.
- [ ] No  - [ ] Sí: ______

## G. Datos, historial y privacidad

**32. ¿Qué se puede borrar definitivamente?** Hoy se borran de verdad servicios, eventos, contactos con sus notas y perfiles (Q-087). Para cada uno:

| Dato | Se puede borrar | Solo se desactiva y se conserva |
|---|---|---|
| Servicio | [ ] | [ ] |
| Evento | [ ] | [ ] |
| Perfil de funcionario | [ ] | [ ] |
| Contacto (persona atendida) y sus notas | [ ] | [ ] |

**33. Historial permanente frente a la Ley 1581** (Q-052). ¿Se puede conservar el historial para indicadores sin los datos que identifican a la persona después de un tiempo?
- [ ] Sí, después de ____ años  - [ ] Se conserva todo, con autorización: ______  - [ ] Lo decide Jurídica

**34. Fotos del personal** (Q-062). ¿Existe la constancia escrita de autorización de cada funcionario?
- [ ] Sí  - [ ] No  - [ ] En trámite

## H. Uso, operación e infraestructura

**35. Población potencial** (Q-074). ¿Cuántas personas pueden usar la plataforma (estudiantes, docentes, personal)?
Respuesta: ______

**36. Picos** (Q-074). ¿En qué semanas son los parciales y las inducciones, y cuánto sube el uso?
Respuesta: ______

**37. ¿Hay alguna medición de uso actual** (visitas por hora, citas por día) que sirva de referencia? (Q-074, Q-075)
Respuesta: ______

**38. Infraestructura** (Q-076, Q-077, **TI**). ¿Dónde se alojará la plataforma y quién la opera?
Respuesta: ______

**39. Disponibilidad, RPO y RTO** (Q-077, **TI**).
- Disponibilidad objetivo: ______ %
- Pérdida máxima tolerable de datos (RPO): ______
- Tiempo máximo para restablecer el servicio (RTO): ______
- Tasa de errores aceptable: ______

**40. Arquitectura y tecnologías propuestas** (Q-080, **TI**). ¿TI aprueba ADR-019 (NestJS como monolito modular, PostgreSQL) y ADR-020 (React, TypeScript y demás)?
- [ ] Sí  - [ ] Con cambios: ______  - [ ] Hay que evaluarlo con TI

## I. Demostraciones que necesito

Para estas no hace falta escribir: basta mostrarlas en la aplicación.

1. Crear una capacitación en **borrador** y abrir la agenda pública del Calendario: ¿aparece? (TD-025)
2. En la versión con base compartida, entrar como funcionario: ¿ve y edita solo sus servicios y su disponibilidad? (Q-089)
3. En Reserva, «Mis asesorías»: ¿se puede cancelar o reprogramar una cita? (Q-086)
4. Cómo usa hoy el CRAI la oferta formativa frente a los servicios con cita (Q-084).
