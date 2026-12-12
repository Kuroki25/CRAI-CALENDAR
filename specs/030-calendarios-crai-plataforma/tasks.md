# 030 · Tareas

Ninguna tarea de implementación puede empezar hasta resolver las tareas bloqueantes (T-001…T-004).

| ID | Tarea | Traza | Estado |
|---|---|---|---|
| T-001 | Decidir la relación con Reservas CRAI y Forms Hub | Q-073; FR-006; ADR-019 | BLOCKED (equipo CRAI y TI) |
| T-002 | Dimensionar: población, activos, concurrencia, picos, volumen, lecturas frente a escrituras | Q-074, Q-075; NFR-001, NFR-018; AC-019 | BLOCKED (CRAI) |
| T-003 | Acordar condiciones de medición, tasa de errores, disponibilidad, RPO y RTO | Q-076, Q-077; NFR-011, NFR-016, NFR-017, NFR-020; AC-014, AC-017, AC-018 | BLOCKED (CRAI y TI) |
| T-004 | Ratificar o ajustar ADR-019 y ADR-020; fijar versiones verificando soporte y compatibilidad en la documentación oficial; validar vistas y licencia de FullCalendar | Q-080; NFR-015 | BLOCKED (TI) |
| T-005 | Definir el alcance funcional: qué capacidades del prototipo entran | Q-078, Q-079; FR-004, FR-005; AC-005 | BLOCKED (CRAI) |
| T-006 | Contratos OpenAPI de Consulta del calendario y Actividades | FR-001…FR-006, FR-010; AC-001, AC-005, AC-006, AC-010 | TODO (tras T-001, T-004, T-005) |
| T-007 | Modelo de datos, migraciones e índices con plan de ejecución sobre datos de volumen | NFR-002, NFR-004; AC-001, AC-011 | TODO (tras T-002) |
| T-008 | Diseño de auditoría y control de concurrencia | FR-007, FR-010, NFR-006; AC-007, AC-010 | TODO |
| T-009 | Plan de observabilidad, respaldos y despliegue con TI | NFR-009, NFR-010, NFR-011; AC-013, AC-014 | TODO (tras T-003) |
| T-010 | Plan de pruebas de accesibilidad y usabilidad (con personas) | NFR-012, NFR-013, NFR-014; AC-015, AC-016 | TODO |
| T-011 | Guion y datos de las pruebas de carga escalonadas | NFR-016…NFR-018; AC-017…AC-019 | TODO (tras T-002, T-003) |
| T-012 | Suite de equivalencia con el prototipo antes de reimplementar | NFR-015; AC-005; spec 022 | TODO |
