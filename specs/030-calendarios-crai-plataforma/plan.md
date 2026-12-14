# 030 · Plan técnico (borrador propuesto)

> **Estado: `APPROVED` (2026-12-13).** El responsable del producto aprobó el alcance (PDR-037…PDR-042) y la arquitectura (ADR-019, ADR-020, ADR-021). Ya no lo bloquean Q-078, Q-080 ni Q-082. Antes de implementar faltan las versiones de ADR-020 (T-004) y, para desplegar, el alojamiento y la operación que define la Dirección de Tecnología (Q-076, Q-077). El backend es **compartido con Reservas CRAI** (ADR-021): este plan cubre los módulos de Calendarios y los módulos comunes que usa. Decisiones en [technical-decisions.md](../../docs/architecture/technical-decisions.md).

## Arquitectura propuesta (ADR-019)

```mermaid
flowchart LR
  subgraph Cliente
    W[Frontend web<br/>React + TypeScript<br/>propuesto]
  end
  LB[Balanceador] --> A1[API réplica 1]
  LB --> A2[API réplica N]
  W -- REST / OpenAPI --> LB
  subgraph API["Backend NestJS · monolito modular (propuesto)"]
    direction TB
    M1[Actividades] & M2[Consulta del calendario] & M3[Acceso y permisos] & M4[Auditoría]
    M5[Integraciones*] & M6[Notificaciones*]
  end
  A1 & A2 --- API
  API --> DB[(PostgreSQL<br/>migraciones e índices)]
  API -. adjuntos, si existen .-> OBJ[(Almacenamiento<br/>de objetos)]
  API -. tareas demoradas, si existen .-> BG[Procesos en<br/>segundo plano]
```

`*` Con el alcance de PDR-040: Google Calendar, Gmail y Webex; notificaciones por correo.

AS-IS: el Calendario CRAI es un archivo HTML que guarda todo en el navegador (`localStorage` `crai-datos`) y carga los datos completos al arrancar ([../../docs/architecture/integrated-prototype.md](../../docs/architecture/integrated-prototype.md)). TO-BE propuesto: el diagrama anterior, con datos en el servidor y consultas acotadas al rango visible (NFR-002).

### Capas dentro de cada módulo

Separación **proporcional a la complejidad**: un módulo simple puede no necesitar las cuatro capas completas.

| Capa | Contiene | No contiene |
|---|---|---|
| Dominio | Conceptos y reglas de negocio (por ejemplo, transiciones de estado de una actividad) | Acceso a base de datos, HTTP, librerías de infraestructura |
| Aplicación | Casos de uso y **puertos** (interfaces que el dominio necesita) | Detalles de persistencia |
| Infraestructura | Adaptadores de persistencia (repositorios) e integraciones | Reglas de negocio |
| Presentación | Controladores HTTP y DTO validados | Lógica de negocio |

Reglas entre módulos:
- se comunican por **contratos explícitos** (servicios de aplicación exportados o eventos internos);
- **ningún módulo modifica directamente las tablas de otro**;
- la API no guarda estado de sesión en la memoria de una réplica, para poder ejecutarse en varias réplicas detrás de un balanceador.

## Validación de los módulos candidatos contra el dominio

| Módulo candidato | Respaldo en el dominio existente | Requisito que lo respalda | Estado |
|---|---|---|---|
| **Actividades** (fechas, estados, publicación) | `capacitaciones` y `eventos` del Calendario ([data-model §3](../../docs/architecture/data-model.md#3-prototipo-integrado-local-calendario-crai-y-capa-fusion)); estados `borrador`/`publicada`/`cancelada` | FR-004, FR-005, FR-010 | Respaldado |
| **Consulta del calendario** (rangos y filtros autorizados) | Agenda pública (029/FR-006), Calendario de actividades (028) | FR-001, FR-002, FR-003, NFR-002 | Respaldado |
| **Acceso y permisos** | Roles de Reserva (`rol_app`) y de las cuentas de demostración (BR-073…BR-076); SSO pendiente (Q-007) | FR-006; 023/FR-006 | Respaldado; identidad compartida y permisos por aplicación (ADR-021, FR-018) |
| **Auditoría** | `auditoria/{fecha}` de Reserva (editable); requisito de registro inmutable | FR-007; 023/FR-010 | Respaldado |
| **Integraciones** | Declaradas y **no conectadas** en el Calendario (029/NFR-001); SSO, PostgreSQL y correo en la spec 020 | Ninguno confirmado para esta plataforma | **Aprobado** (PDR-040, FR-022) |
| **Notificaciones** | Cola de correos y worker (ADR-008, aceptado) | Ninguno confirmado para actividades | **Aprobado** (PDR-040, FR-021) |
| **Atención con funcionarios** (servicios asignados, disponibilidad, citas) | Servicios (`tipos`), disponibilidad y reuniones del Calendario (029/FR-001…FR-003) | FR-011, FR-014; PDR-029, PDR-035 | Respaldado |
| **Funcionarios y áreas** (directorio, áreas, servicios asignados) | `equipo`, `perfiles`, `areas` ([data-model §3](../../docs/architecture/data-model.md#3-prototipo-integrado-local-calendario-crai-y-capa-fusion)) | FR-013; PDR-030, PDR-032 | Respaldado; áreas por confirmar (Q-083) |
| Inscripciones con cupo y lista de espera, recurrencias, aprobaciones | Existen en el prototipo (029/FR-005) o propuestas (019) | Inscripción a actividades: PDR-031, 028/FR-008; sus reglas para producción: ninguna | **Entran** inscripciones, cupo, lista de espera y recurrencias (PDR-039, FR-019); aprobaciones no |

## Datos, consultas e índices

- Consulta principal: actividades **publicadas** cuyo intervalo se cruza con el rango visible, más los filtros seleccionados. Candidato de índice: por estado y rango de fechas (por ejemplo, un índice sobre `inicio` y `fin`, o un rango con GiST como el que ya usa el SQL preparado para reservas). **Se confirma con el plan de ejecución sobre datos de volumen realista** (NFR-004, Q-075).
- Listados administrativos con paginación (NFR-003). El tipo de paginación (por desplazamiento o por cursor) se decide al conocer el volumen.
- **Concurrencia de edición (FR-010):** propuesta de control optimista con un número de versión por actividad. La API rechaza el guardado si la versión enviada no coincide y devuelve el estado actual para resolver el conflicto. Las transiciones que afecten cupos, si se aprueban, van en una transacción con bloqueo.
- **Auditoría (FR-007):** escrita por el servidor en la misma transacción que el cambio, sin UPDATE ni DELETE.
- Migraciones versionadas. El SQL preparado (`despliegue/*.sql`) es el insumo inicial; su compatibilidad con TypeORM está en los conflictos de ADR-019.

## Observabilidad, respaldos y despliegue

| Tema | Propuesta | Pendiente |
|---|---|---|
| Métricas | Latencia por operación (p50, p95), tasa de errores, consultas lentas | Herramienta de TI (Q-007) |
| Registros | Estructurados, con identificador de solicitud y **sin datos personales** | — |
| Errores | Seguimiento centralizado en frontend y backend | Herramienta de TI |
| Respaldos | De reservas e historial; frecuencia inicial por acordar con infraestructura, con restauración de prueba periódica; sin compromiso de pérdida cero | RPO y RTO (Q-077) |
| Despliegue | Réplicas detrás de un balanceador, despliegue sin interrupción y vuelta atrás documentada | Infraestructura (Q-076, Q-077) |

**No se exigen** Redis, colas dedicadas, Kubernetes ni infraestructura distribuida sin una necesidad medida (ADR-019).

## Trazabilidad

| Requisito | Módulo o tema | AC |
|---|---|---|
| FR-001, FR-002, FR-003, NFR-002 | Consulta del calendario | AC-001, AC-002, AC-003, AC-011 |
| FR-004, FR-005, FR-008 | Actividades | AC-004, AC-005, AC-008 |
| FR-006 | Acceso y permisos | AC-006 |
| FR-007 | Auditoría | AC-007 |
| FR-009 | Frontend | AC-009 |
| FR-010, NFR-019 | Actividades | AC-010 |
| FR-011 | Atención con funcionarios | AC-020 |
| FR-012 | Consulta del calendario | AC-021 |
| FR-013 | Funcionarios y áreas | AC-022 |
| FR-014…FR-017 | Atención con funcionarios | AC-023, AC-025…AC-027 |
| FR-018 | Acceso y permisos | AC-028 |
| FR-019, FR-020 | Inscripciones y herramientas | AC-029, AC-030 |
| FR-021, FR-022 | Notificaciones e integraciones | AC-031, AC-032 |
| FR-023…FR-025 | Acceso común, temporadas, borrado | AC-024, AC-033, AC-034 |
| NFR-025 | Operación | AC-035 |
| FR-014, NFR-021 | Atención con funcionarios; operación | AC-023 |
| NFR-024 | Persistencia | AC-024 |
| NFR-003 | Actividades (administración) | AC-012 |
| NFR-009 | Transversal | AC-013 |
| NFR-010, NFR-020 | Operación | AC-014 |
| NFR-012, NFR-013 | Frontend | AC-015, AC-016 |
| NFR-016, NFR-017, NFR-018 | Rendimiento | AC-017, AC-018, AC-019 |

## Deuda y riesgos

Reduce TD-006 (reglas solo en el cliente) y R-01 para el Calendario. Riesgo nuevo: reimplementar sin la suite de equivalencia (spec 022) pierde comportamiento del prototipo (constitución, art. 2).
