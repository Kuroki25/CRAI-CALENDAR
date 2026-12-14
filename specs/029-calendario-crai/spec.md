# 029 · Calendario CRAI (as-is)

| | |
|---|---|
| **Estado de la spec** | `PENDING`: documenta lo existente; falta que el CRAI confirme el alcance y las reglas sin aprobación |
| **Implementación** | `IMPLEMENTED` en `CRAI-App-Local/calendario/index.html` (aplicación entregada por el equipo el 2026-12-09; fuera de este repositorio) |
| **Verificación** | Parcial: `VERIFIED (prototipo local)` solo en lo que ejercen las suites de 026–028 (páginas públicas de servicio y perfil, reserva de asesoría, inscripción, agenda pública, directorio, áreas). El resto, `UNKNOWN` |
| **Aprobación** | Pendiente |
| **Fuente** | `CODE-LOCAL` (inventario del 2026-12-12); S13 (encargo del 2026-12-09); PDR-028 |
| **Depende de** | 026 (fusión), ADR-014 |

## Propósito

Igual que las specs 002–016 hicieron con Reserva, esta spec **levanta lo que ya hace** el Calendario CRAI para que todo
cambio futuro tenga contra qué compararse. No propone funcionalidad nueva. Arquitectura y rutas en
[../../docs/architecture/integrated-prototype.md](../../docs/architecture/integrated-prototype.md#calendario-crai-vistas).

## Requisitos funcionales (lo implementado)

| ID | Requisito | Fuente |
|---|---|---|
| FR-001 | Cada profesional publica servicios (`tipos`) con duración, modalidad, ubicación, capacidad, preparación, descanso, preguntas, política de cancelación y color, y una página pública `#p-<slug>`; cada servicio, `#reservar-<slug>` | CODE-LOCAL `index.html:717`, `:1836` |
| FR-002 | La persona elige fecha y hora entre los horarios libres según la disponibilidad del profesional (BR-086) y confirma con sus datos y consentimiento (Ley 1581) | CODE-LOCAL `:770-840` |
| FR-003 | Reuniones con estados `confirmada`, `realizada`, `cancelada`, `inasistencia`; reprogramar crea una nueva y cancela la anterior; reuniones colectivas con coanfitriones | CODE-LOCAL `:618`, `:3685`, `:4343` |
| FR-004 | Solicitudes de servicio (`#solicitar`) que se asignan a un área y un profesional por reglas (`automatico`, `roundrobin`, `manual`), con traza e historial | CODE-LOCAL `:2034`, `:2295`, `:2523` |
| FR-005 | Capacitaciones con estado `publicada`/`borrador`/`cancelada`, cupo, lista de espera, inscripción pública, asistencia por código o QR y constancia (BR-084) | CODE-LOCAL `:2795-2853`, `:3038` |
| FR-006 | Calendarios con visibilidad `publica`/`interna`/`privada` y agenda pública `#calendario-publico` (BR-085) | CODE-LOCAL `:4538-4559` |
| FR-007 | Vista del personal: Inicio, Mi calendario (día, semana, mes, agenda), Mis reuniones, Contactos (CRM) con interacciones y compromisos | CODE-LOCAL `:916-1105`, `:3942-3995` |
| FR-008 | Encuestas de satisfacción de 2 preguntas por reunión y sondeos para buscar fecha en grupo | CODE-LOCAL `:3289`, `:3409-3447` |
| FR-009 | Tareas automáticas con disparadores, condiciones y acciones | CODE-LOCAL `:3515-3565` |
| FR-010 | Administración: Equipo CRAI, Campos personalizados, Lista de calendarios, Integraciones, Insertar en un sitio web, Datos y apariencia | CODE-LOCAL `:4028-4078`, `:4490` |
| FR-011 | Modo claro, oscuro o según el sistema, guardado en `crai-prefs` | CODE-LOCAL `:628`, `:23-34` |
| FR-012 | Persistencia por `store` sobre `claude.use('db')` con bloqueos atómicos (`slots`, `slotsEsp`, `cupos`) o, sin base, en `localStorage` `crai-datos` | CODE-LOCAL `:647-741` |
| NFR-001 | Integraciones externas (Google, Outlook, Zoom, Teams, correo, WhatsApp) **declaradas y no conectadas**; la interfaz lo dice | CODE-LOCAL `:4028-4043`; ADR-008 |
| NFR-002 | Las páginas públicas no muestran reservas ni datos de otras personas | BR-008, BR-085 |

## Reglas de negocio

BR-084 a BR-087 en [../../docs/product/business-rules.md](../../docs/product/business-rules.md#calendario-crai). Valores por
defecto de disponibilidad (BR-086) y textos sin aplicar (BR-087, Q-070).

## Fuera de alcance

Reserva de espacios: la ruta `espacios` del Calendario se conserva pero la reserva de espacios es de Reserva (PDR-002).

## Preguntas

Q-069 (sistema visual), Q-070 (cancelación), Q-072 (festivos).
