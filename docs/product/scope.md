# Alcance funcional

> Responsabilidad: delimitar qué está dentro y fuera del alcance y la hoja de ruta. El estado real de cada elemento está en [project-status.md](project-status.md); este documento no lo repite.

## Dentro del alcance

Fuente principal: `references/source-documents/01-crai-reserva-plataforma.txt` (fases §22) y `02-estadisticas-experiencia-usuario.txt`. Los ID `F-xx` son los de [project-status.md](project-status.md).

| Fase (spec original §22) | Contenido | Funcionalidades |
|---|---|---|
| 1. MVP funcional | Autenticación y roles, ubicaciones y categorías, recursos, disponibilidad, calendario, crear y cancelar, prevención de conflictos, panel básico | F-01, F-02, F-05, F-08 |
| 2. Automatización | Aprobaciones, notificaciones, QR y check-in, liberación por inasistencia, reglas, historial | F-03, F-04, F-11 (cola de correos) |
| 3. Gestión avanzada | Eventos e inscripciones, inventario, planos interactivos, listas de espera, reservas recurrentes | F-22 (plano: propuesta), F-23 (resto: sin implementar) |
| 4. Inteligencia y analítica | Dashboard avanzado, utilización, exportaciones, demanda, integraciones | F-09, F-14, F-24 |
| Experiencia del usuario | Caracterización, servicios, encuestas, CSAT, NPS, CES, PQRSF, escalamiento, notificaciones, informes, planes | F-10 a F-13, F-16, F-17 |
| Mejoras de diciembre de 2026 | Recomendaciones antes de reservar, aviso de 10 minutos, encuesta por reserva, encuesta general por secciones, perfiles sincronizados, flujo unificado de búsqueda | F-15 a F-20 |
| Prototipo integrado (2026-12-09 a 11) | Calendario CRAI junto a Reserva, Asesorías, cuentas y roles, sesiones de uso de computadores, reporte de fallos, Calendario de actividades | F-26 a F-32 (prototipo local; [../architecture/integrated-prototype.md](../architecture/integrated-prototype.md)) |

## Espacios reservables

Solo los 9 tipos activos del catálogo. Detalle en [business-rules.md](business-rules.md#catálogo-vigente).

Agrupación visible: **Salas** (lectura, estudio en grupo, Digicampus), **Uso individual** (cubículos, computadores), **Capacitaciones** (sala de capacitaciones) y **Zonas de entretenimiento** (videojuegos, audiovisual, películas). El grupo interno de la Sala de capacitaciones es `g-eventos` y su nombre visible es «Capacitaciones».

## Fuera del alcance actual

| Elemento | Motivo | Fuente |
|---|---|---|
| Sala CELEE | Excluida «por ahora» por decisión del CRAI | `00-contexto…` §6 y §8 (PDR-004) |
| «Otros niveles» en el menú | Eliminado | `00-contexto…` §6 |
| Préstamo de equipos sueltos (portátiles, televisores, consolas, audífonos) | Grupo `g-equipos` y sus categorías inactivos en el catálogo. Los computadores se reservan como puestos | Catálogo en ejecución |
| Puesto de lectura, Sala individual, Sala especializada, Espacio para actividades | Categorías inactivas | Catálogo en ejecución |
| Servicios de Comunicación oral y escrita | Categoría `sc-coe` desactivada por decisión de la usuaria (2026-12-04). Se conserva el histórico | PDR-010 |
| Monetización o cobro | No aplica a un servicio institucional | Ninguna fuente lo menciona |
| Eventos con inscripciones, cupos y listas de espera; inventario de equipos; reservas recurrentes | Fase 3 de la spec original, sin implementar | F-23 |
| Vistas de calendario semana y mes | La spec original §7 las pide; hoy solo hay vista por día | F-01 (brecha) |
| Avisos con el navegador cerrado | Requieren un servicio de servidor; hoy funcionan solo con la plataforma abierta | `LEEME.md` del paquete |

## Calendarios CRAI como plataforma institucional (en especificación)

Fuentes: CONV-2026-12-12 y CONV-2026-12-12b. Detalle en la spec [030](../../specs/030-calendarios-crai-plataforma/spec.md); inventario de lo observado en [../handoff/alcance-calendario-crai.md](../handoff/alcance-calendario-crai.md).

Reservas CRAI y Calendarios CRAI son **dos aplicaciones** con frontend y administración propios, presentadas desde un **punto de acceso común** (PDR-034).

| Clase | Contenido |
|---|---|
| **Confirmado** | Finalidad (PDR-035): agendar atención con funcionarios por especialidad, área y servicios asignados, y consultar eventos programados. Más de 5.000 usuarios diarios distribuidos, picos en parciales e inducciones, 14 funcionarios sin límite en el código, unas 60 citas o eventos por semana y 200 o más por mes, consulta 24 horas, horarios de atención configurables (hoy sin domingos), historial conservado, respaldos con recuperación verificable. Control de acceso, auditoría, cambios simultáneos, accesibilidad y mantenibilidad por SDD |
| **Aprobado (2026-12-13)** | Catálogo, reglas de atención, capacidades, integraciones, notificaciones, datos y operación (PDR-037…PDR-042); arquitectura y tecnologías (ADR-019, ADR-020, ADR-021). Las metas de 030/NFR-016…NFR-020 siguen por validar |
| **Observado, fuera del alcance por ahora** | Asistente con IA e integraciones diferidas (PDR-039, PDR-040) |
| **Pendiente** | Plazo de anonimización (Q-052); nombre (Q-081); alojamiento, disponibilidad, RPO y RTO con la Dirección de Tecnología (Q-076, Q-077); versiones de ADR-020 |

## Integraciones (preparadas, no activas)

Inicio de sesión UAO (SSO), directorio institucional, correo (SMTP o Microsoft Graph), PostgreSQL, Microsoft 365 o Google Calendar, control de acceso y aforo. Están en **PENDING** y no deben declararse funcionales sin credenciales, API y autorización (restricción institucional).

## Hoja de ruta conocida

Hay un tablero colaborativo de hoja de ruta mencionado en `documentacion.html` §14 (artefacto «Hoja de ruta»). **No está accesible en este paquete**: ver [../handoff/source-map.md](../handoff/source-map.md).

Orden de trabajo recomendado desde la evidencia disponible:

1. **Consolidación.** Formalizar la aprobación del flujo unificado (spec 001) y cerrar sus vacíos (sección 11 de la especificación de origen truncada).
2. **Única fuente de verdad de catálogos.** Programas, facultades y dependencias (TD-001 en [../handoff/prototype-inventory.md](../handoff/prototype-inventory.md)).
3. **Seguridad de datos del lado servidor.** Validación de reservas y reglas de acceso (ver [../engineering/security.md](../engineering/security.md)).
4. **Decisión de stack institucional.** Con TI, sobre PostgreSQL, SSO y SMTP (ADR pendiente).
5. **Plano interactivo.** Cuando lleguen los planos reales.
6. **Fase 3.** Eventos, inventario y listas de espera, si el CRAI la prioriza. Las capacitaciones con inscripción y lista de espera ya existen en el Calendario CRAI (F-23 parcial, F-28).
7. **Prototipo integrado.** Decidir la línea base de Reserva (Q-064), si el prototipo integrado entra al repositorio, el sistema visual común (Q-069) y el backend de sesiones de uso (`CONTRATO-AGENTE.md`, ADR-006).
