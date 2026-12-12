# Spec 023 · Validación y autorización en el servidor

| Campo | Valor |
|---|---|
| Estado de la spec | **BLOCKED** por ADR-006: sin stack de producción no hay servidor donde implementar. Define **qué** debe garantizar el servidor, no con qué se construye |
| Implementación | **No.** Hoy todas las reglas de negocio se validan únicamente en el cliente (TD-006, R-01) |
| Verificación | **No aplica.** Ningún control de esta spec está implementado; ninguno está verificado |
| Aprobación | **PENDING.** Requiere al CRAI y a TI UAO (Q-007) |
| Fuente | S01 §19 «Seguridad y protección de datos»; S02; S10 §8; [../../docs/engineering/security.md](../../docs/engineering/security.md) (SEC-01…SEC-05); paso 4 de [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md#transición-incremental-propuesta); prioridad 3 de [../../docs/product/scope.md](../../docs/product/scope.md) |
| Código | No hay código de servidor. Insumos **escritos y no ejecutados**: `references/original-prototype/paquete-CRAI-Reserva-UAO/despliegue/crai_reserva_schema.sql`, `crai_experiencia_schema.sql`, `crai_evaluaciones_reserva.sql`, `crai_notificaciones_worker.js` |
| Deuda y riesgos | TD-005, TD-006, R-01, R-02; hallazgos SEC-01, SEC-02, SEC-03, SEC-04 y SEC-05 |

## Principio

Una regla de negocio solo protege un recurso o un dato cuando la aplica **quien guarda los datos**, no quien los envía. El cliente valida para ayudar; el servidor valida para garantizar.

## Problema

El prototipo es adecuado para evaluar la experiencia y **no** para operar con garantías (R-02, «Riesgos principales» de [../../docs/product/project-status.md](../../docs/product/project-status.md)). Los hechos, tomados de [../../docs/engineering/security.md](../../docs/engineering/security.md) y de «Reglas de acceso (versión publicada)» en [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md#reglas-de-acceso-versión-publicada):

| Hallazgo | Hecho | Severidad |
|---|---|---|
| SEC-01 | `ocupacion: write interact`: cualquier usuario autenticado puede escribir franjas de `ocupacion/{recursoId}__{fecha}`, es decir, bloquear recursos o liberar franjas ajenas | Alta |
| SEC-02 | El usuario escribe su propio `reservas/{uid}` con cualquier estado **sin pasar por `validar()`**: por ejemplo, darse una reserva `confirmada` en un recurso que requiere aprobación (BR-031) o superar sus límites (BR-017) | Alta |
| SEC-03 | `contadores: write interact`: se puede alterar el consecutivo de radicados (BR-051) | Media |
| SEC-04 | El rol se calcula en el cliente (`rol()` en `base.js`) y también la visibilidad de las pestañas; la protección real depende de las reglas del runtime, donde `admin` equivale a «editores» | Media |
| SEC-05 | Sin CSP ni SRI en los scripts de CDN (ADR-007: cdnjs con versiones fijas) | Media |
| TD-005 | Reserva y ocupación son **dos escrituras no atómicas**; `release` mitiga el fallo al crear, pero no todos los caminos | — |
| R-01 | Probabilidad media, impacto alto | — |

## Flujo

### AS-IS (prototipo)

```mermaid
sequenceDiagram
  participant C as Cliente (base.js)
  participant V as validar() en el navegador
  participant D as claude.use('db')
  C->>V: BR-010…BR-021
  V-->>C: mensajes en #rerr
  C->>D: claim en ocupacion (lease 1200 ms)
  C->>D: putItem en reservas/{uid}
  Note over C,D: Un cliente modificado omite V<br/>y escribe igual (SEC-01, SEC-02)
```

### TO-BE (requisito para producción)

```mermaid
sequenceDiagram
  participant C as Cliente
  participant S as Servicio de reservas
  participant P as Base de datos
  C->>S: crear reserva (recurso, periodo, personas, datos)
  S->>S: identidad y rol del servidor (no del cliente)
  S->>P: BEGIN · revalidar BR-010…BR-021 · INSERT
  P-->>S: EXCLUDE USING gist / verificar_cruce_bloqueo
  S->>P: auditoría inmutable (usuario, fecha, IP, acción)
  S->>P: COMMIT
  S-->>C: código de reserva o los mismos mensajes del prototipo
  Note over C: El cliente conserva sus validaciones<br/>como ayuda inmediata, no como garantía
```

## Requisitos funcionales

Todos con estado **REQUIRED, no implementado**. La columna «Código» indica el insumo escrito y no ejecutado, cuando existe.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | El servidor **revalida todas** las reglas que hoy valida el cliente al crear una reserva: BR-010 a BR-021, dentro de la misma transacción y antes del INSERT. Los mensajes al usuario son **los mismos** del prototipo (criterio 2 de equivalencia funcional); su texto vive en [../../docs/product/business-rules.md](../../docs/product/business-rules.md) y en [003-reservation-booking](../003-reservation-booking/spec.md) (FR-005, FR-006) y no se reescribe aquí | BR-010…BR-021; S01 §19 | Comentario final de `crai_reserva_schema.sql`: «Las inserciones de reservas pasan por una función RPC que valida cupos por día y semana, anticipación, duración, horario y capacidad dentro de la misma transacción antes del INSERT». **Esa función no está escrita** |
| FR-002 | El servidor revalida también al **modificar** y al **cancelar**: estado de origen admitido, límite de cancelación (BR-032) y pertenencia de la reserva, medidos con el **reloj del servidor** y no con el del navegador (supuesto A2 de la spec 003) | BR-032; 003/A2 | — |
| FR-003 | Ningún cambio de estado de la reserva se acepta tal como lo envía el cliente. Las transiciones del ciclo de vida (BR-031, BR-032, BR-033, BR-034) las ejecuta el servidor y exigen la autorización correspondiente | SEC-02; BR-031…BR-034 | `estado_reserva`, `procesar_inasistencias()` en `crai_reserva_schema.sql` |
| FR-004 | **Creación transaccional**: reserva y ocupación se escriben en una sola transacción. La garantía de no cruce es la restricción `sin_cruces EXCLUDE USING gist (recurso_id WITH =, periodo WITH &&) WHERE (estado IN ('pendiente','confirmada','en_curso'))`, con `sin_cruces_bloqueo` y el trigger `verificar_cruce_bloqueo`. Reemplaza el *lease* del cliente (ADR-004, BR-006) y cierra TD-005. El mensaje de conflicto se conserva (003/FR-007) | TD-005; BR-005, BR-006; ADR-004 | `crai_reserva_schema.sql` líneas 47–77: ya diseñado, sin ejecutar |
| FR-005 | **Solo el servidor escribe la ocupación.** Ningún cliente puede modificarla: se retira `ocupacion: write interact`. La disponibilidad se expone de solo lectura y sin identidad (BR-008); en el esquema preparado, por la vista `disponibilidad_publica` | SEC-01; BR-008 | `CREATE VIEW disponibilidad_publica` en `crai_reserva_schema.sql` |
| FR-006 | **Autorización por rol en el servidor** con permiso mínimo, para los roles del enum `rol_app` (`superadmin`, `admin`, `atencion`, `usuario`) **más `responsable` y `analista`**, que `crai_experiencia_schema.sql` agrega con `ALTER TYPE rol_app ADD VALUE IF NOT EXISTS` (líneas 7–8): solo faltan si se ejecuta únicamente el esquema base. El rol se resuelve en el servidor; `rol()`, `isStaff()`, `XA`, `XAN` y `XR` quedan como presentación | SEC-04; S01 §19 | `rol_app` en `crai_reserva_schema.sql`; `ALTER TYPE` en `crai_experiencia_schema.sql` |
| FR-007 | Políticas de acceso por fila completas. Hoy el SQL preparado solo declara políticas de **lectura** (`reservas_propias`, `perfiles_propios`, con `es_personal()`); faltan las de escritura y falta activar RLS en las demás tablas con datos personales (`respuestas`, `casos`, `evaluaciones_reserva`, `cola_correos`, `auditoria`, `reserva_historial`). Sin política explícita, se deniega | Implementación (SQL); Ley 1581 | `ENABLE ROW LEVEL SECURITY` y `CREATE POLICY … FOR SELECT` en `crai_reserva_schema.sql` líneas 103–108 |
| FR-008 | **Consecutivo del radicado en el servidor**: `contadores_radicado` y `siguiente_radicado()` sustituyen a `xRadicado` con *lease* sobre `contadores/casos-AAAA`; se retira `contadores: write interact`. El formato `CRAI-AAAA-NNNNN` no cambia (BR-051) | SEC-03; BR-051 | `crai_experiencia_schema.sql` líneas 38–48 |
| FR-009 | El **código de reserva** lo genera o lo valida el servidor, con unicidad garantizada (`codigo text NOT NULL UNIQUE`) y sin depender de la aleatoriedad del cliente (supuesto A4 de la spec 003). El formato `CR-AAMMDD-XXXXX` no cambia (BR-030, criterio 4 de equivalencia). Un reintento del cliente no crea dos reservas | BR-030; 003/A4 | `reservas.codigo … UNIQUE` en `crai_reserva_schema.sql` |
| FR-010 | **Auditoría inmutable**, escrita por el servidor, con **usuario, fecha, IP y acción**, sin UPDATE ni DELETE, y que cubra también las acciones del usuario sobre sus reservas. Hoy `auditoria/{fecha}` lo escribe el propio cliente (`audit()` en `base.js`, solo si `S.edit`) y es editable por administradores; la tabla `auditoria` del SQL tiene `en`, `usuario_id`, `rol`, `accion`, `entidad`, `entidad_id` y `detalle`, **sin columna de IP** y sin `REVOKE` | S01 §19 «Registro de actividades administrativas»; SEC-04 | `auditoria` en `crai_reserva_schema.sql` línea 82 |
| FR-011 | Los controles de la **evaluación por reserva** son el modelo a seguir y ya están escritos: `reserva_codigo text NOT NULL UNIQUE`, el trigger `validar_evaluacion_reserva` (verifica dueño, estado y que la reserva haya terminado, y deriva recurso, fecha y horas **de la reserva con la hora del servidor**, no de lo que envíe el navegador) y `REVOKE UPDATE, DELETE ON evaluaciones_reserva FROM PUBLIC`. El mismo patrón se aplica a reservas, respuestas y casos | BR-037; Implementación (SQL) | `crai_evaluaciones_reserva.sql` líneas 5, 30–48 |
| FR-012 | Toda consulta al almacén se hace con **sentencias parametrizadas**; ninguna se arma concatenando entradas del usuario. En el worker de correo (`pg`) se verifica antes de usarlo | S01 §19 «Protección contra inyección SQL» | `crai_notificaciones_worker.js` |
| FR-013 | Protección contra **CSRF** en toda escritura: token o cookies `SameSite`, según el stack que se apruebe | S01 §19 | — |
| FR-014 | El cliente web se sirve con **CSP** y cabeceras de seguridad, y los scripts de CDN con **SRI** o empaquetados localmente. Hoy se usan cdnjs con versión fija y **sin SRI**: qrcodejs 1.0.0, xlsx 0.18.5, jsPDF 2.5.1 y AutoTable 3.8.2 (ADR-007). Antes de producción se revisan los avisos de seguridad de SheetJS 0.18.5. **No depende de ADR-006** | SEC-05; ADR-007 | — |
| FR-015 | La revalidación no se limita a las reservas: también las encuestas (listas cerradas del perfil, BR-012, BR-059), los casos (BR-050…BR-054) y los planes de acción validan sus entradas en el servidor | S02; S10 §8; BR-012, BR-059 | `respuestas`, `casos`, `parametros` en `crai_experiencia_schema.sql` |
| FR-016 | Esta spec es el **lugar donde se acumulan** las anotaciones de la regla permanente de `.claude/rules/security.md`: toda validación nueva del cliente debe tener prevista su validación en el servidor, anotada en [../../docs/engineering/security.md](../../docs/engineering/security.md) y reflejada aquí como un FR nuevo | `.claude/rules/security.md`; `docs/engineering/security.md` | — |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Equivalencia funcional: mismos mensajes de validación (criterio 2) y mismos formatos de código (criterio 4) de [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md#criterios-de-equivalencia-funcional) | APPROVED como criterio; BLOCKED para implementar (ADR-006) |
| NFR-002 | Defensa en profundidad: el cliente conserva sus validaciones como respuesta inmediata; el servidor es la única autoridad. Ninguna se elimina del cliente al moverla | REQUIRED |
| NFR-003 | Fallo cerrado: sin una política o un permiso explícito, la operación se deniega | REQUIRED |
| NFR-004 | Privacidad: ninguna respuesta del servidor expone quién ocupa un recurso ni datos de otros usuarios (BR-008, Ley 1581 de 2012) | REQUIRED (hoy IMPLEMENTED en el cliente) |
| NFR-005 | Secretos solo en un gestor institucional; las variables se documentan **sin valor** (`DATABASE_URL`, `SMTP_*`, `APP_URL`, `MAX_INTENTOS` del worker) | REQUIRED |
| NFR-006 | Ningún control de esta spec se declara verificado sin evidencia reproducible (script o pasos, fecha, entorno y resultado). Hoy **todos** están NOT VERIFIED | REQUIRED (regla de `.claude/rules/security.md`) |
| NFR-007 | La revalidación en el servidor no degrada la consulta de disponibilidad por debajo de lo que hoy percibe el usuario. **Sin métrica definida** | PENDING |
| NFR-008 | Cada escritura rechazada deja registro del motivo sin incluir datos personales | PROPOSED |

## Reglas de negocio aplicadas

Las reglas viven en [../../docs/product/business-rules.md](../../docs/product/business-rules.md); aquí solo se indica dónde debe aplicarlas el servidor. Hoy **ninguna** está validada del lado servidor.

| BR | Qué exige | Dónde se aplica (requisito) |
|---|---|---|
| BR-002, BR-007 | Horario, días de servicio y recurso activo | FR-001 |
| BR-004, BR-005, BR-006 | Rango libre completo y sin dobles reservas | FR-004, FR-005 |
| BR-008 | No mostrar quién reservó | FR-005, NFR-004 |
| BR-010…BR-020 | Datos, perfil, pasado, anticipación, duración, capacidad, límites, cruce propio, motivo y autorización Ley 1581 | FR-001 |
| BR-021 | Recomendaciones de uso aceptadas, con su versión, antes de confirmar | FR-001 |
| BR-030 | Código `CR-AAMMDD-XXXXX` único | FR-009 |
| BR-031, BR-032, BR-033, BR-034 | Aprobación previa, límite de cancelación, tolerancia e inasistencia | FR-002, FR-003 |
| BR-037 | Una sola evaluación por reserva, solo del dueño y solo al terminar | FR-011 |
| BR-051 | Radicado consecutivo por año | FR-008 |
| BR-012, BR-059 | Perfil con listas cerradas y un solo campo según el tipo | FR-015 |

## Dependencias con otros módulos

- **Decisión de stack:** ADR-006 ([../../docs/architecture/technical-decisions.md](../../docs/architecture/technical-decisions.md)). Es el bloqueo principal.
- **Frontera de datos:** ADR-003. El cliente consume el servicio por `claude.use('db')` adaptado o por una API; ADR-003 advierte que cambiar la capa de datos **no basta** para tener seguridad.
- **Reservas:** [003-reservation-booking](../003-reservation-booking/spec.md) aporta los mensajes y el formato del código (003/NFR-001 remite a esta spec).
- **Aprobación, ingreso e inasistencias:** [004-approval-workflow](../004-approval-workflow/spec.md) y [005-checkin-attendance](../005-checkin-attendance/spec.md) dependen de FR-003.
- **Administración y roles:** [007-administration-catalog](../007-administration-catalog/spec.md) depende de FR-006 y FR-010.
- **Pruebas:** [022-regression-suite](../022-regression-suite/spec.md) es la línea base que debe demostrar estos controles (paso 1 de la transición).
- **Integraciones:** [020-institutional-integrations](../020-institutional-integrations/spec.md) aporta SSO, la base institucional y el correo; de ella depende la identidad que este servidor autoriza.

## Fuera de alcance

- **La elección del stack, el proveedor o el framework: ADR-006.** Esta spec define qué debe garantizar el servidor, no con qué se construye. No se recomienda ninguna tecnología.
- SSO UAO, PostgreSQL institucional y envío de correo → [020-institutional-integrations](../020-institutional-integrations/spec.md) (Q-007).
- La suite de pruebas que debe demostrar estos controles → [022-regression-suite](../022-regression-suite/spec.md) (TD-011).
- Los datos personales de la versión publicada (SEC-06, Q-019) → [020-institutional-integrations](../020-institutional-integrations/spec.md); es una **dependencia de cumplimiento** de esta spec: no se migran sin decisión.
- La política de retención, el aviso de privacidad y la revisión jurídica (PROPOSED en `security.md`).
- Copias de seguridad y operación, que son de TI UAO (Q-007).
- Cambios en la interfaz: esta spec no modifica ninguna pantalla.

## Supuestos

- **A1.** El prototipo sigue en uso para evaluar la experiencia mientras esta spec esté bloqueada; la mitigación vigente es la de R-01 (revisión periódica del personal) y no presentarlo como producción (R-02).
- **A2.** Las reglas se expresan como funciones puras y datos administrables, de modo que la misma regla pueda evaluarse en el cliente y en el servidor sin duplicar valores (TD-001 aparte).
- **A3.** Los esquemas SQL preparados se toman como **insumo**, no como decisión: usan la convención `auth.uid()` de Supabase y habría que adaptarlos a la autenticación que se apruebe.
- **A4.** Las políticas RLS de solo lectura del SQL implican que, con RLS activo y sin políticas de escritura, toda escritura debe pasar por una función del servidor; esa función aún no existe (FR-001).

## Preguntas abiertas de esta spec

1. **ADR-006**: sin stack no hay servidor. Bloquea todos los FR salvo FR-014 y FR-016.
2. **Q-007**: protocolo del SSO, PostgreSQL y alojamiento de TI UAO; define cómo se resuelve la identidad que autoriza.
3. **Q-019** y SEC-06: qué se hace con los datos personales de la versión publicada antes de migrar.
4. **PENDIENTE (sin Q asignada):** `audit()` solo registra cuando `S.edit` es verdadero, así que las acciones de los usuarios sobre sus propias reservas **no quedan auditadas**. ¿La auditoría de producción debe cubrir también al usuario final, y con qué retención?
5. **PENDIENTE (sin Q asignada):** la tabla `auditoria` del SQL preparado no tiene columna para la dirección IP, que `security.md` exige. ¿Se registra la IP y por cuánto tiempo, según la Ley 1581?
6. **PENDIENTE (sin Q asignada):** NFR-007 no tiene métrica; hay que definir el objetivo de latencia aceptable para la consulta de disponibilidad con 63 recursos.
