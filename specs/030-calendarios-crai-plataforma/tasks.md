# 030 · Tareas

Ninguna tarea de implementación puede empezar hasta resolver las tareas bloqueantes (T-001…T-004).

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Decidir las relaciones técnicas entre Reservas CRAI, Calendarios CRAI y el punto de acceso común (la relación funcional ya está en PDR-034) | Q-082; FR-006; ADR-019 | DONE (ADR-021, 2026-12-13) |
| T-002 | Dimensionar: población, activos, concurrencia, picos, volumen, lecturas frente a escrituras | Q-074, Q-075; NFR-001, NFR-018; AC-019 | DONE en lo de producto (PDR-041); la concurrencia se mide en T-011 |
| T-003 | Acordar condiciones de medición, tasa de errores, disponibilidad, RPO y RTO | Q-076, Q-077; NFR-011, NFR-016, NFR-017, NFR-020; AC-014, AC-017, AC-018 | Delegada a la Dirección de Tecnología (PDR-041) |
| T-004 | Ratificar o ajustar ADR-019 y ADR-020; fijar versiones verificando soporte y compatibilidad en la documentación oficial; validar vistas y licencia de FullCalendar | Q-080; NFR-015 | Ratificación y versiones DONE (2026-12-13, ADR-022); FullCalendar se valida en la fase de agenda |
| T-005 | Definir el alcance funcional: qué capacidades del prototipo entran | Q-078, Q-079; FR-004, FR-005; AC-005 | DONE (PDR-039, PDR-040) |
| T-006 | Contratos OpenAPI de Consulta del calendario y Actividades | FR-001…FR-006, FR-010; AC-001, AC-005, AC-006, AC-010 | TODO (tras T-001, T-004, T-005) |
| T-007 | Modelo de datos, migraciones e índices con plan de ejecución sobre datos de volumen | NFR-002, NFR-004; AC-001, AC-011 | TODO (tras T-002) |
| T-008 | Diseño de auditoría y control de concurrencia | FR-007, FR-010, NFR-006; AC-007, AC-010 | IN PROGRESS: auditoría con antes y después en la misma transacción e inmutable por disparador; control de versión con 409 en servicios (`plataforma/api`) |
| T-009 | Plan de observabilidad, respaldos y despliegue con TI | NFR-009, NFR-010, NFR-011; AC-013, AC-014 | TODO (tras T-003) |
| T-010 | Plan de pruebas de accesibilidad y usabilidad (con personas) | NFR-012, NFR-013, NFR-014; AC-015, AC-016 | TODO |
| T-011 | Guion y datos de las pruebas de carga escalonadas | NFR-016…NFR-018; AC-017…AC-019 | TODO (tras T-002, T-003) |
| T-012 | Suite de equivalencia con el prototipo antes de reimplementar | NFR-015; AC-005; spec 022 | TODO |
| T-013 | Confirmar áreas y catálogo de servicios y eventos | Q-083, Q-084; FR-011, FR-012, FR-013; AC-020, AC-021, AC-022 | DONE (PDR-037) |
| T-014 | Retención y anonimización configurables: la aplicación aplica el plazo que fije la Dirección de Tecnología | Q-052; NFR-024; AC-024 | TODO (el plazo lo define la Dirección de Tecnología) |
| T-015 | Configuración de horarios de atención y acceso 24 h | FR-014, NFR-021; AC-023 | TODO (tras T-004) |
| T-016 | Contratos y reglas de atención: gestión posterior con enlace firmado, plazo configurable, festivos y sábados | FR-014…FR-017; AC-025…AC-027 | TODO (tras T-004) |
| T-017 | Permisos por rol y por propietario en el backend compartido | FR-018; AC-028; ADR-021 | IN PROGRESS: servicios por rol y propietario en la API y la interfaz; falta la disponibilidad (T-015) |
| T-018 | Inscripciones y herramientas del Calendario, con su suite de equivalencia | FR-019, FR-020; AC-029, AC-030 | TODO (tras T-012) |
| T-019 | Notificaciones por correo e integraciones de PDR-040 | FR-021, FR-022; AC-031, AC-032 | TODO (tras Q-007) |
| T-020 | Enlace al punto de acceso, temporadas altas, borrado y conservación | FR-023…FR-025, NFR-024; AC-024, AC-033, AC-034 | TODO |
| T-021 | Control de errores conocidos antes de cada paso a operación | NFR-025; AC-035 | TODO |
