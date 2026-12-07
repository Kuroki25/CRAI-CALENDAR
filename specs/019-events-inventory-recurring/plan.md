# Spec 019 · Plan técnico

> **No hay implementación.** Este documento expone el **impacto sobre el modelo existente** y el enfoque que se propondría. **No es un plan ejecutable:** el plan real requiere la priorización de la fase 3 por el CRAI, las decisiones de la sección «Preguntas abiertas de esta spec» ([spec.md](spec.md#preguntas-abiertas-de-esta-spec)) y, para producción, **ADR-006**. No se propone aquí ningún stack ni modelo relacional nuevo.

## Impacto sobre el modelo existente

| Supuesto actual | Lo rompe | Consecuencia |
|---|---|---|
| Una reserva = un `recursoId` | FR-006, FR-011 | Una reserva debe poder referenciar varios recursos (sala + equipos) sin duplicar el proceso de reserva |
| Una reserva = una fecha | FR-015 | Hace falta un identificador de serie y N ocurrencias; el *lease* de BR-006 hoy cubre **un** `ocupacion/{recursoId}__{fecha}` |
| El cupo se consume por franjas de tiempo | FR-003, FR-004 | El cupo del evento se consume **por persona**: es otra unidad de control de concurrencia (NFR-004) |
| Un solicitante por reserva | FR-003 | Los inscritos son registros propios con perfil, confirmación y asistencia individual |
| `recursos.estado` ∈ `activo`, `mantenimiento` | FR-009 | Ampliar a disponible, reservado, prestado, en mantenimiento y fuera de servicio sin romper BR-007 ni BR-041 |
| `validar()` cuenta reservas individuales | FR-016, FR-017 | BR-017 y BR-014 no tienen una interpretación definida para una serie: **bloquea** la implementación |

## Enfoque propuesto

| Pieza | Decisión propuesta | Requisitos |
|---|---|---|
| Inventario de equipos | **Reutilizar** `recursos` con categorías de `g-equipos` en lugar de una colección paralela; agregar número de serie e historial de utilización | FR-008, FR-012, NFR-007, A3 |
| Reactivación del catálogo | Desde Administración, como datos: activar `g-equipos`, `c-portatil`, `c-tv`, `c-consola`, `c-audifonos`; sustituir `r-por-01` (`demo: true`) por el inventario real | FR-012, NFR-003 |
| Entrega y devolución | **Extender** `checkIn` y `checkOut`, que ya distinguen `esEquipo` y piden el estado del equipo, en lugar de escribir un circuito nuevo | FR-010, FR-013 |
| Estados del equipo | Ampliar el conjunto de `recursos.estado` como catálogo administrable, conservando `activo` y `mantenimiento` | FR-009 |
| Varios recursos por reserva | Modelo por decidir (reserva con lista de recursos frente a reservas ligadas por un identificador común). **Requiere decisión** y actualización de `data-model.md` | FR-006, FR-011 |
| Eventos y sesiones | Objetos nuevos (`actividad` → `sesión` → `inscripción`) que **consumen** el proceso de reserva existente para la sala y los equipos, sin reimplementarlo | FR-001, FR-002, FR-006 |
| Cupos y lista de espera | Control de concurrencia equivalente al *lease* de BR-006 sobre el contador de cupo de cada sesión | FR-004, NFR-004 |
| Inscripciones | Reutilizan el perfil único (BR-059) y el `combo` de catálogos de perfil | FR-003 |
| Notificaciones | Eventos nuevos en la cola `cola/{uid}` con su estado, sin simular envío (ADR-008, BR-055) | FR-005, NFR-006 |
| Reservas recurrentes | Serie + ocurrencias; validación previa de **todas** las fechas y escritura atómica por fecha. Interpretación de BR-017 y BR-014 **antes** de escribir código | FR-014…FR-018 |
| Privacidad | Listas de inscritos y de préstamos solo para el personal, con auditoría; entrada previa en `security.md` y revisión `security-reviewer` | NFR-001, NFR-002 |
| Montaje en el prototipo | Si se prototipa, módulo nuevo por envoltura (ADR-005) con prefijo CSS propio y posición declarada en el orden de carga (R-05) | NFR-007 |

## Riesgos y deuda

- **R-05** (orden de carga): tres capacidades que envuelven `validar`, `crearReserva`, `checkIn` y `checkOut` multiplican la dependencia de orden entre módulos.
- **TD-001** (catálogos duplicados): el inventario agrega catálogos nuevos (estados de equipo, periodicidades); si no se centralizan, aumenta la deuda.
- **TD-011** (sin suite de pruebas versionada): la verificación de series y cupos no es razonable sin suite de regresión; la prioridad 3 de `CLAUDE.md` va antes.
- **ADR-006 pendiente**: cupos y series concurrentes son justamente el caso que el `localStorage` del prototipo no puede garantizar. Prototipar la interfaz es posible; declarar la regla cumplida, no.
- **SEC** / privacidad: las listas de inscritos son datos personales de terceros; es el primer caso del producto en el que un usuario vería datos de otros. Requiere revisión antes de diseñar la pantalla.

## Pendiente para cerrar la spec

1. **Priorización de la fase 3 por el CRAI** (`scope.md`). Sin ella, todo lo demás está bloqueado.
2. Respuesta a los 9 puntos **PENDIENTE (sin Q asignada)** de [spec.md](spec.md#preguntas-abiertas-de-esta-spec) y asignación de sus `Q-xxx`.
3. Reglas de negocio nuevas en `docs/product/business-rules.md` **antes** de implementar (cupos, lista de espera, serie, préstamo); no se crean aquí.
4. Decisión sobre varios recursos por reserva, con su actualización de `data-model.md` y de las reglas de acceso.
5. ADR-006 aprobado, por NFR-002 y NFR-004.
6. Suite de regresión versionada (prioridad 3 de `CLAUDE.md`).
7. Inventario real de equipos y planos aparte (el plano interactivo de la misma fase depende de Q-002).
