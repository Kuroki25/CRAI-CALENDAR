# Spec 023 · Plan técnico

> **No hay implementación.** Este plan describe el enfoque **propuesto** y lo que falta para poder siquiera planear en detalle. El stack no se elige aquí (ADR-006).

## Enfoque propuesto

Dos frentes independientes: el que depende del stack (todo lo de datos) y el que no (cliente web).

| Pieza | Decisión | Requisitos |
|---|---|---|
| Autoridad de las reglas | Una sola implementación de referencia de BR-010…BR-021 en el servidor, invocada dentro de la transacción de creación. El cliente conserva las suyas como respuesta inmediata | FR-001, FR-015, NFR-002 |
| Mensajes | Catálogo de mensajes compartido, con los textos del prototipo (criterio 2 de equivalencia). No se traducen códigos de error a textos nuevos | FR-001, NFR-001 |
| Creación de la reserva | Una función del servidor: valida, inserta la reserva y deja que la base rechace los cruces con `sin_cruces` (`EXCLUDE USING gist`) y `verificar_cruce_bloqueo`. Sin *lease* (ADR-004 queda superado para producción) | FR-004 |
| Ocupación | Deja de ser un documento escribible: pasa a ser una **consulta derivada** de las reservas y los bloqueos vigentes (vista `disponibilidad_publica`), de solo lectura y sin identidad | FR-005, NFR-004 |
| Identidad y rol | Se resuelven en el servidor a partir de la sesión institucional; `rol()` del cliente solo decide qué se pinta. Permiso mínimo por rol, incluidos `responsable` y `analista` | FR-006 |
| Reglas de acceso | Políticas por fila para lectura **y** escritura, y RLS activo en todas las tablas con datos personales. Sin política, se deniega | FR-007, NFR-003 |
| Consecutivos | `siguiente_radicado()` en el servidor; código de reserva con unicidad garantizada e idempotencia ante reintentos | FR-008, FR-009 |
| Auditoría | Tabla de solo inserción, escrita por el servidor, con usuario, fecha, IP y acción; requiere agregar la columna de IP al esquema preparado | FR-010 |
| Patrón de referencia | `crai_evaluaciones_reserva.sql`: `UNIQUE`, trigger que valida dueño y estado y deriva los datos de la reserva, más `REVOKE UPDATE, DELETE`. Se replica en reservas, respuestas y casos | FR-011 |
| Cliente web | CSP, cabeceras de seguridad y SRI o empaquetado local de los cuatro scripts de CDN. **Avanza sin esperar ADR-006** | FR-014 |
| Acumulación | Cada validación nueva del cliente agrega aquí su FR y su anotación en `docs/engineering/security.md` | FR-016 |

## Secuencia propuesta

Corresponde al paso 4 de [../../docs/engineering/migration-strategy.md](../../docs/engineering/migration-strategy.md#transición-incremental-propuesta), que exige antes el paso 1 (línea base de comportamiento, spec 022) y el paso 3 (ADR-006).

```mermaid
flowchart LR
  A[022 · Suite de regresión<br/>paso 1] --> B[ADR-006 · Stack<br/>paso 3]
  B --> C[023 · Servicio de reservas<br/>validación y transacción · paso 4]
  C --> D[020 · Autenticación y<br/>autorización institucional · paso 5]
  E[FR-014 · CSP, SRI y cabeceras] -.no depende de ADR-006.-> C
```

## Riesgos y deuda

- **R-01** (media · alto) y **R-02** (alta · alto): se cierran solo con esta spec implementada; mientras no lo esté, la mitigación es no operar con garantías.
- **TD-005**: lo cierra FR-004 (una sola transacción). Hasta entonces, `release` sigue siendo la única mitigación.
- **TD-006**: es el objeto de esta spec.
- **TD-011**: sin la suite de regresión (spec 022) no se puede demostrar que el servidor produce los mismos mensajes y los mismos resultados.
- **TD-001**: si los catálogos siguen duplicados, el servidor podría validar contra valores distintos de los que ve el cliente.
- **R-05**: al retirar el *lease* del cliente hay que revisar los envoltorios de `crearReserva` y `putItem` (specs 001 y 015).
- Riesgo de regresión propio: endurecer las reglas de acceso puede dejar sin funcionar pantallas de administración que hoy leen colecciones completas.

## Pendiente para cerrar la spec

Ver [tasks.md](tasks.md). En orden:

1. **ADR-006 aprobado** con TI UAO (Q-007). Sin esto no hay plan detallado posible.
2. Suite de regresión versionada (spec 022) como línea base de equivalencia.
3. Escribir la función de creación de reserva que hoy solo existe como comentario en `crai_reserva_schema.sql`.
4. Completar el esquema preparado: políticas de escritura, RLS en las tablas restantes, columna de IP en `auditoria`.
5. Decidir la auditoría de las acciones del usuario final y su retención (preguntas 4 y 5 de la spec).
6. CSP, cabeceras y SRI en el cliente web (FR-014), que puede avanzar ya.
7. Revisión `security-reviewer` y evidencia reproducible de cada control antes de declarar nada verificado (NFR-006).
