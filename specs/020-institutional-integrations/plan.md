# Spec 020 · Plan técnico

> **No hay implementación.** Este plan describe el enfoque **propuesto** y, sobre todo, lo que ya está escrito como insumo. No elige el stack: eso es **ADR-006** y está PENDING. No recomienda proveedor.

## Lo que ya existe como insumo (escrito, no ejecutado)

| Pieza | Decisión | Requisitos |
|---|---|---|
| `crai_reserva_schema.sql` | Catálogo, perfiles, recursos, reservas con `periodo tstzrange`, bloqueos, historial, auditoría, cola de correos, RLS y vista pública. Extensiones `btree_gist` y `pgcrypto` | FR-007, FR-008, FR-014 |
| `crai_experiencia_schema.sql` | Extiende el anterior (no duplica usuarios ni servicios): directorio, programas, servicios, encuestas en JSONB, respuestas, casos con radicado, eventos, escalamiento, tokens, planes y vista agregada | FR-005, FR-009, FR-013 |
| `crai_evaluaciones_reserva.sql` | Una evaluación por reserva con `UNIQUE` y trigger de dueño, estado y fin; sin UPDATE ni DELETE | FR-010 |
| `crai_notificaciones_worker.js` | Despacho de `cola_correos` con `pg` + `nodemailer`, lotes de 20 con `FOR UPDATE … SKIP LOCKED`, reintentos y plantillas mínimas comentadas | FR-016, FR-017, NFR-004, NFR-006 |
| Frontera de datos del prototipo | `claude.use()` (ADR-003) como punto de sustitución de la persistencia | FR-003 |
| Panel de estado del correo | `xbCorreo` muestra la cola completa y «SMTP no configurado»; `xMail` solo encola | FR-015, FR-019, NFR-005 |

## Enfoque propuesto (orden obligado)

1. Responder **Q-007** y aprobar **ADR-006**. Sin esto, nada de lo siguiente puede empezar.
2. Línea base de regresión (spec 022) y única fuente de verdad de catálogos (spec 021).
3. Ejecutar los esquemas en un entorno de pruebas de TI y **corregir lo que no compile**, empezando por `es_personal()` y las políticas que llaman a `auth.uid()` (FR-004).
4. Cerrar las brechas del modelo (FR-011) y cargar el catálogo conservando los ID (FR-012).
5. Servicio de reservas en el servidor (spec 023) sobre la restricción de exclusión (FR-008).
6. Autenticación institucional (FR-001…FR-005) y retiro del rol calculado en el cliente.
7. Desplegar el worker con secretos institucionales y completar `plantillas_correo` (FR-016…FR-020). Solo entonces `correoEstado` pasa a `activo`.
8. Decidir Q-019 **antes** de mover un solo dato de la versión publicada.

## Riesgos y deuda

- **R-02:** presentar la versión publicada como producción. Se mitiga con el rótulo de prototipo y esta spec en `BLOCKED`.
- **R-03:** sin worker no hay avisos con el navegador cerrado.
- **R-06 / SEC-06:** datos personales reales en la base del entorno de artefactos (Q-019).
- **SEC-01, SEC-02, SEC-03:** las reglas de acceso amplias desaparecen solo cuando escriba el servidor (specs 023 y FR-009).
- **TD-005:** reserva y ocupación en dos escrituras no atómicas; la restricción de exclusión la cierra.
- **TD-006:** validación solo en el cliente.
- **TD-001:** catálogos duplicados; migrarlos antes de cargarlos (Q-020).
- **Riesgo de ejecución no registrado:** `ALTER TYPE … ADD VALUE` del enum `rol_app` solo está en el segundo esquema y no es reversible; si se ejecuta fuera de orden, los roles `responsable` y `analista` no existen.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md): **todas** las tareas de ejecución están `BLOCKED`.

1. Respuesta de TI UAO a Q-007 y ADR aprobado de stack (ADR-006).
2. Decisión del CRAI y de Jurídica sobre Q-019.
3. Ejecución y validación de los tres esquemas en un PostgreSQL institucional, con evidencia.
4. Plantillas de correo aprobadas para todos los eventos encolados (FR-020).
5. Prueba real de entrega de un correo con credenciales institucionales, sin datos personales reales.
6. Actualización de [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) con las inexactitudes detectadas (ver el informe de esta spec).
