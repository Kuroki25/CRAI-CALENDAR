# 030 · Calendarios CRAI: plataforma para uso institucional

| | |
|---|---|
| **Estado de la spec** | `APPROVED` por el responsable del producto (2026-12-13): finalidad, relación con Reservas CRAI, alcance, catálogo, reglas de atención, integraciones, notificaciones, datos y arquitectura (PDR-034…PDR-042; ADR-019, ADR-020, ADR-021). Alojamiento y operación: Dirección de Tecnología |
| **Implementación** | **En curso** en `plataforma/` (ADR-022). Fase 1 (2026-12-13): identidad y permisos comunes, auditoría, catálogo de áreas, funcionarios y servicios, búsqueda pública y gestión de servicios. La referencia del modelo de funcionamiento sigue siendo el prototipo integrado (PDR-036; specs 026–029) |
| **Verificación** | **Parcial, entorno local (2026-12-13).** 17 pruebas de integración de la API contra PostgreSQL, 9 unitarias, 7 de componentes y un recorrido en Chrome (escritorio, celular y modo oscuro: 78 de 78). Detalle por criterio en `acceptance-criteria.md`; el resto sigue planificado |
| **Aprobación** | `APPROVED` (responsable del producto, 2026-12-13). No quedan preguntas de producto abiertas; Q-052, Q-076 y Q-077 están delegadas a la Dirección de Tecnología |
| **Fuente** | `CONV-2026-12-12` (contexto y propuesta técnica); `CONV-2026-12-12b` (aclaraciones del responsable del producto); `CONV-2026-12-13` (cuestionario respondido); PDR-029, PDR-031, PDR-034…PDR-042; specs 028 y 029; inventario [alcance-calendario-crai.md](../../docs/handoff/alcance-calendario-crai.md) |
| **Funcionalidad** | F-33 de [../../docs/product/project-status.md](../../docs/product/project-status.md) |
| **Depende de** | ADR-019, ADR-020 y ADR-021 (APPROVED); Q-007, Q-076 y Q-077 (Dirección de Tecnología); versiones de ADR-020 (T-004) |

## Propósito

Calendarios CRAI permite **consultar y agendar servicios ofrecidos por los funcionarios** según su especialidad, su área y los servicios que tienen asignados, y **mostrar los días y horas de los eventos programados** para que la comunidad conozca la oferta (PDR-035). Es una aplicación propia, con su frontend y su administración, que se presenta junto a Reservas CRAI desde un **punto de acceso común** (PDR-034).

No se diseña desde cero: el prototipo integrado define el modelo de funcionamiento (PDR-036). Esta spec fija qué calidad debe tener la plataforma antes de elegir cómo construirla. Las capacidades del prototipo que entran se fijaron en PDR-039 y PDR-040; el comportamiento de referencia está en el [inventario](../../docs/handoff/alcance-calendario-crai.md).

## Cómo leer esta spec

| Clase | Qué significa aquí | Dónde está |
|---|---|---|
| **Requisito confirmado** | Lo confirmó el equipo o el responsable del producto, o ya lo respalda una spec o una decisión vigente | FR y NFR-001…NFR-015, NFR-021…NFR-025 |
| **Meta propuesta** | Objetivo inicial **por validar**, no una garantía ni un resultado medido | NFR-016…NFR-020 |
| **Arquitectura aprobada** | Cómo se construye: aprobada; versiones por fijar | [plan.md](plan.md), ADR-019, ADR-020, ADR-021 |
| **Capacidad observada** | Existe en el prototipo. Las que entran están en PDR-039 y PDR-040; su comportamiento de referencia, en el inventario, §6–§7 | [Inventario](../../docs/handoff/alcance-calendario-crai.md) |
| **Supuesto** | Lo que se da por hecho mientras no se confirme | «Supuestos» |
| **Decisión pendiente** | Bloquea o condiciona decisiones concretas | «Decisiones pendientes», `Q-xxx` |

## Relación con Reservas CRAI (PDR-034)

```mermaid
flowchart TB
  P[Punto de acceso común<br/>enlaces a cada funcionalidad] --> R[Reservas CRAI<br/>frontend y administración propios]
  P --> C[Calendarios CRAI<br/>frontend y administración propios]
  R -- identidad, backend NestJS modular,<br/>PostgreSQL por esquemas (ADR-021) --- C
  R -. enlace de vuelta .-> P
  C -. enlace de vuelta .-> P
```

| Aspecto | Estado |
|---|---|
| Experiencia de acceso y navegación unificada | **Confirmado** (PDR-034). En el prototipo, la portada de `CRAI-App-Local/` (F-26) |
| Funcionalidades y administración propias de cada aplicación | **Confirmado** (PDR-034) |
| Identidad e inicio de sesión | **Compartidos** (ADR-021): se ingresa una vez; cada aplicación verifica sus propios permisos |
| Backend, base de datos e infraestructura | **Compartidos** (ADR-021): backend NestJS modular, PostgreSQL con esquemas por módulo, una fuente responsable por dato compartido; infraestructura compartida al inicio |
| Punto de acceso común | En el sitio de la UAO o de la Biblioteca; cada aplicación enlaza de vuelta (PDR-041, FR-023) |

## Usuarios: totales, activos y concurrentes

Los tres conceptos se miden y se dimensionan por separado. Usuarios diarios no equivale a conexiones simultáneas.

| Concepto | Definición | Valor |
|---|---|---|
| Usuarios totales (población potencial) | Personas que pueden usar la plataforma | **Toda la comunidad**, sin un tope fijado (PDR-041) |
| Usuarios activos | Personas que la usan en un periodo | **Más de 5.000 al día, distribuidos durante el día** (CONV-2026-12-12b). Es un dato para preparar la plataforma, no una capacidad comprobada |
| Usuarios concurrentes | Personas con una acción en curso en la misma ventana corta | Se miden en las pruebas de carga (NFR-018) y en operación |
| Picos institucionales | Periodos de alta demanda | **Parciales e inducciones** (CONV-2026-12-12b); las fechas se configuran desde administración (PDR-041, FR-024) |
| Funcionarios | Personas que ofrecen servicios | **14 hoy** (PDR-032); la administración permite incorporar más, sin límite en el código (FR-013) |
| Volumen | Citas y eventos | **Unos 60 por semana y 200 o más por mes** (CONV-2026-12-12b): referencias aproximadas, no límites |

## Requisitos funcionales confirmados

| ID | Requisito | Fuente |
|---|---|---|
| FR-001 | Encontrar actividades **por fecha** (día, semana y agenda) y por los **filtros relevantes** que estén autorizados para quien consulta. Los filtros vigentes en el prototipo son área, responsable y buscador (028/FR-007); la lista definitiva se confirma con el CRAI | CONV-2026-12-12; 028/FR-004, FR-007 |
| FR-002 | Consultar el **detalle** de una actividad y **reconocer cambios y cancelaciones** sin depender del color: el estado y la fecha del cambio se leen como texto | CONV-2026-12-12; 029/FR-005 |
| FR-003 | Disponer de una **vista de agenda adecuada para el celular** | CONV-2026-12-12; 028/FR-010 |
| FR-004 | **Crear y editar actividades** con un flujo claro para las personas que las administran | CONV-2026-12-12 |
| FR-005 | Las actividades tienen **fechas, estado y publicación**. En el prototipo los estados son `borrador`, `publicada` y `cancelada` (029/FR-005); solo lo publicado es visible para el público (BR-085). El conjunto definitivo se confirma con el CRAI | CONV-2026-12-12; 029/FR-005; BR-085 |
| FR-006 | **Control de acceso:** la consulta pública muestra solo lo publicado y sin datos personales de otras personas; crear, editar, publicar y cancelar exigen un rol autorizado, comprobado en el servidor | CONV-2026-12-12; BR-008; 023/FR-006 |
| FR-007 | **Integridad:** cada creación, cambio de estado y edición queda en un registro de auditoría con quién, cuándo y qué cambió | CONV-2026-12-12; 023/FR-010 |
| FR-008 | Las **validaciones** se muestran junto al campo, dicen qué pasó y cómo seguir; ante un error recuperable (red, conflicto, sesión vencida) **se conservan los datos ingresados** | CONV-2026-12-12; [ux-guidelines](../../docs/design/ux-guidelines.md) |
| FR-009 | Toda vista presenta estados de **carga**, **resultado vacío** y **error con acción de recuperación** (por ejemplo, «Reintentar») | CONV-2026-12-12; 028/FR-010 |
| FR-010 | **Modificaciones simultáneas:** si dos personas editan la misma actividad, la segunda en guardar recibe un aviso de conflicto con los cambios de la otra; no hay pérdida silenciosa de información | CONV-2026-12-12 |
| FR-011 | **Agendar atención con un funcionario:** la persona encuentra al funcionario por su especialidad, su área y los servicios que tiene asignados, y elige fecha y hora dentro de su disponibilidad. En el prototipo, Asesorías en Reserva lleva a «Elegir fecha» en el Calendario (PDR-029). Catálogo: PDR-037 | CONV-2026-12-12b; PDR-029, PDR-035, PDR-037 |
| FR-012 | **Consulta de eventos programados** (días y horas de la oferta), distinta de agendar atención: un evento se consulta y, cuando sus reglas lo permiten, se inscribe; no se agenda como una cita. En el prototipo, las ofertas con `agendable: false` y el Calendario de actividades (PDR-031). Las reglas de inscripción salen del alcance aprobado (Q-078) | CONV-2026-12-12b; PDR-031, PDR-035; 028/FR-008 |
| FR-013 | **Administración de funcionarios, áreas y servicios asignados**, sin un número máximo de funcionarios fijado en el código. Áreas vigentes: PDR-037 | CONV-2026-12-12b; PDR-032, PDR-037 |
| FR-014 | **Horarios de atención y disponibilidad configurables desde administración** por funcionario y servicio. Valores iniciales: los de BR-086 de lunes a viernes, **sábados de 8:00 a 18:00** y domingos sin atención. Son valores de configuración, no reglas del código | CONV-2026-12-12b; PDR-038; BR-086 |
| FR-015 | **Gestión posterior de la cita y de la inscripción:** la persona cancela o reprograma desde su cuenta o con un enlace del correo de confirmación; el funcionario también puede hacerlo. Rige el plazo de FR-016 | CONV-2026-12-13; PDR-038; BR-090 |
| FR-016 | **Plazo para cancelar o reprogramar**, configurable desde administración; por omisión 2 horas antes. Se aplica y se comprueba en el servidor | CONV-2026-12-13; PDR-038; BR-087 |
| FR-017 | Los días hábiles y los horarios **descuentan automáticamente los festivos de Colombia** | CONV-2026-12-13; PDR-038 |
| FR-018 | **Permisos por rol y por propietario:** cada funcionario administra solo sus servicios y su disponibilidad; administración ve y cambia todos. Cada persona entra a la administración de su rol y cada aplicación verifica sus permisos. Todos los funcionarios ven las estadísticas | CONV-2026-12-13; PDR-038; ADR-021 |
| FR-019 | **Inscripciones a eventos:** cupo máximo, lista de espera con paso automático, fecha de cierre, asistencia por código o QR **solo para inscritos**, constancia de asistencia y eventos que se repiten. El personal puede inscribir después del cierre | CONV-2026-12-13; PDR-039; BR-084, BR-089 |
| FR-020 | **Herramientas del Calendario:** solicitudes con asignación automática por reglas, campos personalizados, contactos y compromisos, encuestas de satisfacción, «Buscar fecha en grupo», estadísticas, tareas automáticas e inserción en sitios web. Su comportamiento de referencia es el del prototipo (PDR-036) | CONV-2026-12-13; PDR-039 |
| FR-021 | **Notificaciones por correo:** confirmación de cita, recordatorio, cancelación o reprogramación, aviso al funcionario de una cita nueva, confirmación de inscripción, aviso de cupo liberado y resumen diario al funcionario. El remitente se configura desde la aplicación | CONV-2026-12-13; PDR-040; ADR-008 |
| FR-022 | **Integraciones:** Google Calendar, Gmail y Webex, conectadas con credenciales y autorización institucional. Las demás integraciones quedan para más adelante (PDR-040) | CONV-2026-12-13; PDR-040 |
| FR-023 | Cada aplicación tiene un **enlace de vuelta al punto de acceso común** | CONV-2026-12-13; PDR-041 |
| FR-024 | Las **fechas de temporada alta** (parciales, inducciones u otras) se configuran desde administración; no se fijan en el código | CONV-2026-12-13; PDR-041 |
| FR-025 | **Borrado:** se pueden borrar servicios, eventos y perfiles de funcionario. Los contactos y sus notas solo se desactivan y se conservan. Citas, inscripciones y solicitudes conservan su historial | CONV-2026-12-13; PDR-042 |

## Requisitos no funcionales confirmados

| ID | Requisito | Fuente |
|---|---|---|
| NFR-001 | **Crecimiento:** la plataforma admite más usuarios, funcionarios, actividades e integraciones sin rediseñar la arquitectura | CONV-2026-12-12, CONV-2026-12-12b |
| NFR-002 | **Consulta acotada:** el calendario pide al servidor solo el **rango visible** y los filtros seleccionados; nunca descarga todo el histórico | CONV-2026-12-12 |
| NFR-003 | Los **listados administrativos** se paginan cuando su tamaño lo requiera | CONV-2026-12-12 |
| NFR-004 | **Consultas e índices** se optimizan con evidencia (plan de ejecución o medición), no por suposición | CONV-2026-12-12 |
| NFR-005 | **Caché:** solo si las mediciones lo justifican, respetando permisos y necesidades de actualización, y con su invalidación definida antes de incorporarla | CONV-2026-12-12 |
| NFR-006 | **Transacciones y control de concurrencia** donde las reglas lo requieran (agendar una cita, publicar, cancelar y, si se aprueban, cupos) | CONV-2026-12-12; 023/FR-004 |
| NFR-007 | Las tareas demoradas (exportaciones, importaciones, notificaciones), **si se incluyen**, se procesan en segundo plano | CONV-2026-12-12; ADR-008 |
| NFR-008 | Los adjuntos, **si existen**, se guardan fuera del disco local de las réplicas de la API | CONV-2026-12-12 |
| NFR-009 | **Observabilidad:** métricas, registros y seguimiento de errores desde la primera versión desplegada | CONV-2026-12-12 |
| NFR-010 | **Respaldos de las reservas y del historial**, con **recuperación verificable** mediante restauraciones de prueba periódicas. No se afirma pérdida cero: el alcance de la pérdida tolerable es el RPO que se defina (Q-077) | CONV-2026-12-12, CONV-2026-12-12b |
| NFR-011 | **Despliegue y recuperación** planificados considerando la disponibilidad (objetivo en Q-077) | CONV-2026-12-12 |
| NFR-012 | **Accesibilidad** WCAG 2.1 AA: navegación por teclado, manejo del foco (al abrir y cerrar diálogos, al cambiar de vista), contraste ≥ 4,5:1, etiquetas accesibles y estados que no dependen solo del color | CONV-2026-12-12; constitución, art. 5 |
| NFR-013 | **Usabilidad** en computador (1366 × 900) y celular (390 px) sin desplazamiento horizontal | CONV-2026-12-12; `.claude/rules/testing.md` |
| NFR-014 | Conserva la **identidad visual** existente; esta spec no rediseña la aplicación (Q-069 decide el sistema visual común) | CONV-2026-12-12; constitución, art. 3; PDR-036 |
| NFR-015 | **Mantenibilidad:** evolución por SDD, módulos con contratos explícitos y pruebas automatizadas por nivel | CONV-2026-12-12; constitución, art. 1 |
| NFR-021 | **Consulta las 24 horas, todos los días**, incluidos los domingos. Los horarios de atención no cierran el acceso a la aplicación | CONV-2026-12-12b |
| NFR-022 | **Preparada para más de 5.000 usuarios diarios** distribuidos durante el día, para toda la comunidad y para los **picos de parciales e inducciones**. No es un dato de concurrencia ni una capacidad comprobada | CONV-2026-12-12b; PDR-041 |
| NFR-023 | **Volumen de referencia:** unas 60 citas o eventos por semana y 200 o más por mes. Sirven para dimensionar y para los datos de prueba; no son límites | CONV-2026-12-12b |
| NFR-024 | **Historial conservado** para indicadores: citas, inscripciones, solicitudes y contactos se conservan y siguen contando aunque se borre el servicio, el evento o el perfil al que se refieren (FR-025). El plazo de retención y la anonimización los decide la Dirección de Tecnología (Q-052); la aplicación permite aplicarlos con el plazo que se fije, sin cambios de código | CONV-2026-12-12b; CONV-2026-12-13; PDR-042 |
| NFR-025 | **Sin errores conocidos:** la plataforma no entra en operación con errores conocidos. La disponibilidad, el RPO, el RTO y la tasa de errores de operación los define la Dirección de Tecnología (Q-077) | CONV-2026-12-13; PDR-041 |

## Metas iniciales por validar

Son **metas propuestas**, no garantías ni resultados medidos. Se confirman cuando se respondan Q-074, Q-076 y Q-077.

| ID | Meta | Condición para medirla |
|---|---|---|
| NFR-016 | **Primera vista útil** del calendario en **hasta 2,5 s** | Condiciones de prueba acordadas: dispositivo, red y definición de «primera vista útil» (Q-076) |
| NFR-017 | **Consultas habituales de API** con percentil 95 **inferior a 500 ms** | Lista de operaciones incluidas (Q-076) e infraestructura de referencia |
| NFR-018 | **Pruebas de carga escalonadas** de 100, 500 y 1.000 usuarios concurrentes, con pausas y acciones realistas | Escenarios de [testing-strategy.md](../../docs/engineering/testing-strategy.md#rendimiento-y-carga-planificado). **No representan una estimación confirmada del uso real**: los 5.000 usuarios diarios (NFR-022) no se traducen en concurrencia sin medirla |
| NFR-019 | **Cambios simultáneos:** el 100 % de los conflictos se detecta; ninguna pérdida silenciosa | Prueba con dos sesiones editando la misma actividad o agendando la misma franja |
| NFR-020 | **Recuperación:** restauración de un respaldo comprobada en un entorno de prueba | RPO y RTO por definir con infraestructura (Q-077) |

## Supuestos

- **A1.** Los escenarios de 100, 500 y 1.000 concurrentes son **escenarios de prueba**, no estimaciones de uso.
- **A2.** El prototipo integrado es la **referencia del modelo de funcionamiento**, no la base de código: su código no se migra (decisión del equipo, 2026-12-12; PDR-036).
- **A3.** La identidad visual vigente se conserva hasta que Q-069 decida el sistema visual común.

## Decisiones pendientes

| Pregunta | Qué condiciona |
|---|---|
| Q-052 Plazo de retención y anonimización (Dirección de Tecnología) | NFR-024 |
| Q-076 Infraestructura y condiciones de medición (Dirección de Tecnología) | Medición de NFR-016 y NFR-017 |
| Q-077 Disponibilidad, RPO y RTO (Dirección de Tecnología) | NFR-010, NFR-011, NFR-020 |
| Q-007 Proveedor de identidad y servicio de correo (Dirección de Tecnología) | ADR-021, FR-021 |

**Resueltas el 2026-12-13:** Q-067, Q-070…Q-072, Q-074, Q-075, Q-078…Q-087, Q-089, Q-090 (PDR-037…PDR-043, ADR-021). Q-088 (asistente con IA) queda para más adelante.

## Fuera de alcance de esta spec

- El **Asistente CRAI con IA** y las integraciones diferidas por PDR-040: quedan para más adelante (PDR-039, PDR-040).
- Aprobaciones de actividades: propuestas en la spec 019, no incluidas en PDR-039.
- La reserva de espacios, que es de Reservas CRAI (PDR-002, PDR-034).
- Eliminar, ampliar o rediseñar funcionalidades del prototipo por suposición (PDR-036).
- Implementar código: esta spec es documental.
