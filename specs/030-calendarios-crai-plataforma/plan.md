# 030 · Plan técnico (borrador propuesto)

> **Estado: `PROPOSED` · bloqueado para implementar.** Las ambigüedades críticas Q-073 (relación con otros proyectos), Q-078 (capacidades en alcance) y Q-080 (ratificación) siguen abiertas, así que según `.claude/rules/sdd.md` este plan **no habilita la implementación**. Documenta la propuesta técnica para que el CRAI y TI la evalúen. Decisiones en ADR-019 (arquitectura) y ADR-020 (tecnologías) de [technical-decisions.md](../../docs/architecture/technical-decisions.md).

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

`*` Solo si Q-079 los incluye en el alcance.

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
| **Acceso y permisos** | Roles de Reserva (`rol_app`) y de las cuentas de demostración (BR-073…BR-076); SSO pendiente (Q-007) | FR-006; 023/FR-006 | Respaldado; el origen de la identidad depende de Q-073 |
| **Auditoría** | `auditoria/{fecha}` de Reserva (editable); requisito de registro inmutable | FR-007; 023/FR-010 | Respaldado |
| **Integraciones** | Declaradas y **no conectadas** en el Calendario (029/NFR-001); SSO, PostgreSQL y correo en la spec 020 | Ninguno confirmado para esta plataforma | **Pendiente** (Q-079) |
| **Notificaciones** | Cola de correos y worker (ADR-008, aceptado) | Ninguno confirmado para actividades | **Pendiente** (Q-079) |
| Reservas, inscripciones, cupos, recurrencias, aprobaciones | Existen en el prototipo (029/FR-002, FR-003, FR-005) o propuestas (019) | Ninguno para esta plataforma | **No se agregan** (Q-078) |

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
| Respaldos | Diarios como mínimo inicial, con restauración de prueba periódica | RPO y RTO (Q-077) |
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
| NFR-003 | Actividades (administración) | AC-012 |
| NFR-009 | Transversal | AC-013 |
| NFR-010, NFR-020 | Operación | AC-014 |
| NFR-012, NFR-013 | Frontend | AC-015, AC-016 |
| NFR-016, NFR-017, NFR-018 | Rendimiento | AC-017, AC-018, AC-019 |

## Deuda y riesgos

Reduce TD-006 (reglas solo en el cliente) y R-01 para el Calendario. Riesgo nuevo: reimplementar sin la suite de equivalencia (spec 022) pierde comportamiento del prototipo (constitución, art. 2).
